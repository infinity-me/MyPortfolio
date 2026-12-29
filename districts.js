import { stone } from "./surfaces";
import * as T from "three";
import {
  group,
  box,
  cyl,
  ell,
  rod,
  sign,
  lit,
  V,
  mesh,
  pi,
  tau,
  rand,
} from "./shapes";
import { bake, pine, tree, lamp } from "./landscape";
export const angle = (i) => [-1.795, -0.948, 0, 0.973, 1.663, 2.567, 3.695][i];
export const radial = (a, d) => V(-Math.sin(a) * d, 0, -Math.cos(a) * d);
export const shifts = [1, 8, 3, 6, 2, 7, 4];
export const site = (i, d = 35) => radial(angle(i), d + shifts[i]);
const bend = (d, i) =>
  [-1.05, 3.3, -1.83, -2.6, 1.99, 2.42, -2.15][i] *
  Math.sin(pi * T.MathUtils.clamp((d - 16) / (19 + shifts[i]), 0, 1)) ** 2;
export function surface(x, z) {
  const radius = Math.hypot(x, z);
  if (radius >= 54.12 && radius <= 58.21) return "boards";
  if (
    radius <= 12 ||
    Math.abs(radius - 25) < 1.71 ||
    radius > 62.5 ||
    (Math.abs(x) < 2.45 && z > 10 && z < 35)
  )
    return "step";
  for (let i = 0; i < shifts.length; i++) {
    const az = angle(i),
      d = -x * Math.sin(az) - z * Math.cos(az);
    if (
      d > 9.47 &&
      d < 36.36 + shifts[i] &&
      Math.abs(x * Math.cos(az) - z * Math.sin(az) - bend(d, i)) < 2.81
    )
      return "step";
  }
  return "grass";
}
export function avenue(path, i) {
  const end = 36.36 + shifts[i];
  const center = (d) => V(bend(d, i), 0.026, -d);
  const marks = [
    0xffc488, 0xedac75, 0xffc083, 0xe6a577, 0xf2bb8a, 0xd69978, 0xf2bc88,
  ];
  const points = [];
  for (let j = 0; j <= 34; j++) {
    const d = 9.47 + ((end - 9.47) * j) / 34,
      p = center(d),
      q = center(d + 0.02),
      right = V(0.02, 0, q.x - p.x).normalize();
    for (let s of [-1, 1])
      points.push(...p.clone().addScaledVector(right, 2.78 * s));
    if (!j) continue;
    for (let s of [-1, 1]) {
      const k = points.length - (s === 1 ? 3 : 6),
        a = V().fromArray(points, k - 6),
        b = V().fromArray(points, k);
      const m = a.clone().lerp(b, 0.5);
      box(
        path,
        0xffe0ad,
        m.x,
        0.038,
        m.z,
        0.139,
        0.064,
        a.distanceTo(b) + 0.026,
      ).rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
      if (j % 4 === 0)
        box(
          path,
          0xffe0ad,
          p.x + s * 1.96,
          0.037,
          p.z,
          0.057,
          0.009,
          1.51,
        ).rotation.y = -Math.atan2(q.x - p.x, 0.02);
    }
  }
  const geom = new T.BufferGeometry();
  geom.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geom.setIndex(
    Array.from({ length: 34 }, (_, j) =>
      [0, 1, 2, 2, 1, 3].map((v) => v + j * 2),
    ).flat(),
  );
  geom.computeVertexNormals();
  const uv = [];
  for (let j = 0; j <= 34; j++) {
    const v = ((end - 9.47) * j) / 34 / 4;
    uv.push(0, v, 1.39, v);
  }
  geom.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  mesh(path, geom, stone(marks[i], 1, true), 0, 0, 0).castShadow = false;
}
export const lake = V(18, 0, -37);
export const animals = [
  [7.1, 13],
  [-6.78, 12.9],
  [16, -6.4],
  [13.3, -16.9],
  [-18, 7.4],
  [18, -30.12],
];
export const encounter = (x, z) =>
  animals.some(([a, b]) => (x - a) ** 2 + (z - b - 0.64) ** 2 < 3.21 ** 2);
export const lagoon = (x, z) =>
  ((x - lake.x) / 9.3) ** 2 + ((z - lake.z) / 6.4) ** 2 < 1;
export const summit = V(-43, 2.4, -11.5);
export function terrainHeight(x, z) {
  const bridge = Math.abs(Math.hypot(x, z) - 56.18);
  if (bridge < 2.48)
    return 0.107 * (1 - T.MathUtils.smoothstep(bridge, 2.09, 2.48));
  const d = Math.hypot(x - summit.x, z - summit.z);
  return d < 10 ? summit.y * (0.5 + 0.5 * Math.cos((pi * d) / 10)) : 0;
}
export function scenery(root, targets, block) {
  const decor = group(root),
    r = rand(31459);
  const hill = new T.PlaneGeometry(20, 20, 36, 36);
  hill.rotateX(-pi / 2);
  const pos = hill.attributes.position;
  for (let j = 0; j < pos.count; j++)
    pos.setY(
      j,
      terrainHeight(pos.getX(j) + summit.x, pos.getZ(j) + summit.z) - 0.025,
    );
  hill.computeVertexNormals();
  mesh(decor, hill, 0x739856, summit.x, 0, summit.z);
  for (let j = 0; j < 14; j++) {
    const a = (j * tau) / 14;
    const scale = 0.74 + r() * 0.8;
    if ([2, 3, 4, 9, 10, 11].includes(j)) continue;
    const x = summit.x + Math.sin(a) * 9,
      z = summit.z + Math.cos(a) * 9;
    pine(decor, x, z, scale);
    block(V(x, 0, z), 0.27, 4);
  }
  const water = new T.MeshStandardMaterial({
    color: 0x21717a,
    roughness: 0.23,
    metalness: 0.21,
  });
  const pond = new T.Mesh(new T.CircleGeometry(1, 96), water);
  pond.name = "Lagoon";
  pond.position.set(lake.x, 0.026, lake.z);
  pond.scale.set(9.34, 6.43, 1);
  pond.rotation.x = -pi / 2;
  pond.receiveShadow = true;
  root.add(pond);
  // Keep the layout of the seeded scenery independent of the water surface.
  for (let i = 0; i < 86; i++) r();
  for (let j = 0; j < 24; j++) {
    const a = (j * tau) / 24;
    ell(
      decor,
      j % 2 ? 0x647173 : 0x879177,
      18 + 9.59 * Math.sin(a),
      0.07,
      -37 + (j === 0 ? 10.1 : 6.47) * Math.cos(a),
      0.31 + r() * 0.57,
      0.21 + r() * 0.59,
      0.46 + r() * 0.39,
      true,
    );
  }
  for (let i = 0; i < 8; i++) {
    const a = [0.27, 0.6, 1.88, 2.22, 2.91, 3.86, 4.04, 4.43][i],
      p = radial(a, 48 + r() * 3);
    const g = group(decor, ...p);
    g.rotation.y = a;
    const h = 3.03 + r() * 2.14;
    box(
      g,
      [0xf7c590, 0xc46847, 0xffdeb5, 0x599395][i % 4],
      0,
      h * 0.5,
      0,
      5.3,
      h,
      4.47,
    );
    cyl(g, 0x643956, 0, h + 0.91, 0, 4.33, 2, 0.017, 4).rotation.y = pi / 4;
    for (let s of [-1, 1]) {
      box(g, 0x374051, s * 1.63, h * 0.57, 2.25, 1.32, 1.57, 0.1);
      box(g, lit(0xffcc87), s * 1.63, h * 0.57, 2.315, 1.13, 1.39, 0.05);
    }
    box(g, 0x603d3d, 0, 1.12, 2.28, 1.19, 2.24, 0.18);
    for (let j = -1; j <= 1; j++) {
      box(g, 0x423248, j * 1.48, h * 0.57, -2.24, 1.13, 1.58, 0.11);
      box(g, lit(0xfad698), j * 1.48, h * 0.57, -2.309, 0.98, 1.43, 0.081);
      box(g, 0x423248, j * 1.48, h * 0.57, -2.36, 0.04, 1.5, 0.041);
      box(g, 0x423248, j * 1.48, h * 0.57 - 0.11, -2.36, 1.054, 0.046, 0.041);
    }
    block(p, 3.41, h + 2);
  }
  for (let i = 0; i < 89; i++) {
    const a = r() * tau,
      d = 43 + r() * 9,
      x = d * Math.sin(a),
      z = d * Math.cos(a);
    if (
      lagoon(x, z) ||
      terrainHeight(x, z) > 0 ||
      Math.cos(a * 12) > 0.72 ||
      targets.some((o) => o.p.distanceTo(V(x, 0, z)) < 12)
    )
      continue;
    if (i % 3) pine(decor, x, z, 0.77 + r() * 0.91);
    else tree(decor, x, z, 0.68 + r() * 0.49, i % 2, r, true);
    block(V(x, 0, z), 0.32, 4);
  }
  // Use the same seeded layout for the garden scenery.
  // Small wayfinding signs, cycle racks and a terraced spring.
  const fountain = group(decor, 12, 0, -21);
  cyl(fountain, 0xd6b588, 0, 0.29, 0, 2.1, 0.58);
  cyl(fountain, 0x36a3ba, 0, 0.61, 0, 1.91, 0.09);
  cyl(fountain, 0xffd19a, 0, 1.05, 0, 0.28, 1.37);
  cyl(fountain, 0xffd19a, 0, 1.58, 0, 0.67, 0.3, 1.15);
  block(V(12, 0, -21), 2.09, 1.95);
  const drops = new T.InstancedMesh(
    new T.SphereGeometry(0.055, 5, 4),
    lit(0xa6ecff),
    108,
  );
  root.add(drops);
  for (let i = 0; i < 4; i++) {
    const b = group(decor, -5.4 - i * 0.62, 0, -29);
    for (let s of [-1, 1])
      rod(b, 0x4a5367, V(0, 0, s * 0.48), V(0, 0.81, s * 0.48), 0.047);
    box(b, 0x4a5367, 0, 0.811, 0, 0.094, 0.094, 1.044);
  }
  block(V(-6.33, 0, -29), 1.26, 1);
  const flock = Array.from({ length: 16 }, (_, i) => {
    const g = group(root),
      wing = [];
    for (let s of [-1, 1]) {
      let pivot = group(g);
      ell(
        pivot,
        i < 10 ? 0xfff2d5 : 0xffa244,
        s * 0.29,
        0,
        0,
        0.345,
        0.054,
        0.138,
        true,
      );
      wing.push(pivot);
    }
    if (i >= 10) g.scale.setScalar(0.29);
    return { g, wing };
  });
  bake(decor);
  return (t) => {
    const m = new T.Matrix4();
    for (let i = 0; i < 108; i++) {
      let a = (i * tau) / 9,
        f = (Math.floor(i / 9) / 12 + t * 0.89) % 1;
      drops.setMatrixAt(
        i,
        m.makeTranslation(
          12 + 1.62 * f * Math.cos(a),
          1.7 + 4.63 * f * (1 - f) - 1.1 * f,
          -21 + 1.62 * f * Math.sin(a),
        ),
      );
    }
    drops.instanceMatrix.needsUpdate = true;
    flock.forEach(({ g, wing }, i) => {
      const a = t * (i < 10 ? 0.087 : 0.37) + i * 4.8;
      g.position.set(
        i < 10 ? 38 * Math.cos(a) : 24 + 10 * Math.cos(a),
        i < 10 ? 13 + i + Math.sin(a) : 1.64 + 0.55 * Math.cos(3 * a),
        i < 10 ? 38 * Math.sin(a) : -27 + 7 * Math.sin(a),
      );
      g.rotation.y = -a;
      wing[0].rotation.z = Math.sin(t * (i < 10 ? 5 : 17) + i) * 0.73;
      wing[1].rotation.z = -wing[0].rotation.z;
    });
  };
}
