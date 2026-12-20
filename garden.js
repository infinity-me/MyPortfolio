import * as T from "three";
import { V, rand, tau, pi, group, ell, ring, clamp } from "./shapes";
import { terrainHeight, lagoon, surface } from "./districts";

// Two batches for the whole island. Wind and footsteps are evaluated in the vertex shader.
function field(root, uniforms, foliage) {
  const random = rand(foliage ? 310 : 87);
  const count = foliage ? 6850 : 738;
  const geo = foliage
    ? new T.ConeGeometry(0.031, 0.19, 3)
    : new T.OctahedronGeometry(0.114);
  const material = new T.MeshLambertMaterial();
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader =
      "uniform float tick,pace; uniform vec3 walker;\n" + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      "#include <project_vertex>",
      `
     vec3 center = instanceMatrix[3].xyz;
     vec2 delta=center.xz-walker.xz;
     float pressure=1.-smoothstep(.1,1.34,dot(delta,delta));
     float breath=sin(tick*1.7+center.x*1.66+center.z*1.08);
     vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
     ${
       foliage
         ? `
      float tip=max(0.,position.y+.095);
      mvPosition.xz += tip*(.226*vec2(breath,.51*breath)+delta*pressure*2.2);
      mvPosition.y-=tip*pressure*.68;
     `
         : `
      float wake=pressure*(.2+pace);
      mvPosition.xz+=wake*.87*delta+.012*breath;
      mvPosition.y+=wake*(.19+.117*sin(tick*9.+center.x));
     `
     }
     mvPosition=modelViewMatrix*mvPosition;
     gl_Position=projectionMatrix*mvPosition;
   `,
    );
  };
  material.customProgramCacheKey = () => (foliage ? "grass" : "leaves");
  const batch = new T.InstancedMesh(geo, material, count);
  const xform = new T.Object3D(),
    color = new T.Color();
  for (let i = 0; i < count;) {
    const a = random() * tau,
      d = 12.8 + random() * 40,
      x = d * Math.sin(a),
      z = d * Math.cos(a);
    if (lagoon(x, z) || (foliage && surface(x, z) !== "grass")) continue;
    const height = 0.74 + 0.73 * random();
    for (let blade = 0; blade < (foliage ? 5 : 1) && i < count; blade++) {
      const xx = x + random() * 0.24,
        zz = z + random() * 0.25;
      const s = height * (0.68 + 0.37 * random());
      xform.position.set(
        xx,
        terrainHeight(xx, zz) + (foliage ? 0.085 * s - 0.032 : 0.069),
        zz,
      );
      xform.rotation.set(
        0,
        random() * tau,
        foliage ? 0.53 - random() : random() * 0.18,
      );
      xform.scale.set(...(foliage ? [s, s, s] : [s * 0.68, 0.121, s * 1.19]));
      xform.updateMatrix();
      batch.setMatrixAt(i, xform.matrix);
      color.set(
        (foliage
          ? [0x589367, 0x75ac6b, 0x42815c, 0x91b86a]
          : [0xffba62, 0xf48356, 0xd68b47, 0xe09661])[i % 4],
      );
      batch.setColorAt(i++, color);
    }
  }
  root.add(batch);
}
export function garden(root, player) {
  const uniforms = {
    walker: { value: player },
    tick: { value: 0 },
    pace: { value: 0 },
  };
  field(root, uniforms, true);
  field(root, uniforms, false);
  const ripples = Array.from({ length: 5 }, () => {
    const m = new T.MeshBasicMaterial({
      color: 0xacfaff,
      transparent: true,
      depthWrite: false,
    });
    const ringMesh = ring(root, m, 0, 0, 0, 1, 0.021);
    ringMesh.rotation.x = -pi / 2;
    ringMesh.visible = false;
    return { ringMesh, born: -20 };
  });
  let current = 0,
    previous = -2;
  const birds = Array.from({ length: 6 }, (_, i) => {
    const home = V(((i % 3) - 1) * 0.86 + (i < 3 ? 7 : -7), 0, i < 3 ? 20 : 13);
    const body = group(root, ...home),
      wings = [];
    ell(body, 0x374d66, 0, 0.157, 0, 0.125, 0.108, 0.187);
    ell(body, 0x657d92, 0, 0.248, 0.107, 0.087, 0.092, 0.095);
    ell(body, 0xffb464, 0, 0.239, 0.218, 0.034, 0.019, 0.072, true);
    for (const s of [-1, 1]) {
      ell(body, 0x181322, s * 0.068, 0.269, 0.156, 0.013, 0.013, 0.016);
      const wing = group(body, 0, 0.189, 0);
      ell(wing, 0x94a4bf, s * 0.132, 0, -0.023, 0.173, 0.022, 0.097, true);
      wings.push(wing);
    }
    return { body, wings, home, depart: -8 };
  });
  return (t, speed) => {
    uniforms.tick.value = t;
    uniforms.pace.value = clamp(speed / 6);
    const r = Math.hypot(player.x, player.z);
    if (speed > 0.84 && t > previous + 0.26 && Math.abs(r - 56.2) < 2.05) {
      const o = ripples[current++ % ripples.length];
      o.ringMesh.position
        .copy(player)
        .add(
          V(
            (player.z / r) * 1.96 * (current % 2 ? -1 : 1),
            0,
            (-player.x / r) * 1.96 * (current % 2 ? -1 : 1),
          ),
        );
      o.ringMesh.position.y = 0.063;
      o.born = t;
      previous = t;
    }
    for (const { ringMesh, born } of ripples) {
      const u = (t - born) / 1.06;
      ringMesh.visible = u < 1;
      if (u < 1) {
        ringMesh.scale.setScalar(0.11 + u * 0.94);
        ringMesh.material.opacity = 0.52 * (1 - u);
      }
    }
    for (let i = 0; i < birds.length; i++) {
      const b = birds[i],
        dist = player.distanceTo(b.home);
      if (dist < 3.37 && speed > 3.25 && t - b.depart > 6) b.depart = t;
      const u = clamp((t - b.depart) / 5.7),
        a = u * tau;
      const fly = Math.sin(pi * u);
      b.body.position
        .copy(b.home)
        .add(
          V(
            3 * Math.sin(a),
            4.1 * fly + 0.013 * Math.cos(6 * t + i),
            -3.62 * (1 - Math.cos(a)),
          ),
        );
      b.body.rotation.y =
        u < 1 ? a + pi / 2 : i + 0.43 * Math.sin(t * 0.59 + i);
      b.wings.forEach(
        (wing, j) =>
          (wing.rotation.z =
            (j ? 1 : -1) * (u === 1 ? -1.01 : Math.cos(t * 16 + i) * 0.84)),
      );
    }
  };
}
