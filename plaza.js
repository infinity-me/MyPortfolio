import * as T from "three";
import {
  V,
  pi,
  tau,
  group,
  mesh,
  box,
  cyl,
  rod,
  ell,
  ring,
  sign,
  lit,
  glow,
  rand,
  place,
  canvas,
  plane,
  ease,
} from "./shapes";
import {
  bake,
  landscape,
  pine,
  tree,
  lamp,
  circle,
  balloon,
} from "./landscape";
import { monument } from "./monument";
import { house, roads } from "./portals";
import { projects } from "./projects";
import {
  angle,
  radial,
  site,
  shifts,
  avenue,
  scenery,
  terrainHeight,
  surface,
  lagoon,
  encounter,
} from "./districts";
export { angle, radial } from "./districts";
import { landmarks, inCanal } from "./landmarks";
export function plaza() {
  const root = new T.Group(),
    r = rand(98),
    blocks = [],
    land = group(root),
    targets = [],
    districts = [],
    balloons = [];
  const sky = landscape(root);
  let dusk = 0,
    golden = false,
    previous = 0;
  const gold = 0xf5af59,
    stone = 0xffdfb2,
    slate = 0x273445;
  const block = (p, r, h = 4) => blocks.push({ p, r, h });
  cyl(land, 0x417f6c, 0, -1.26, 0, 70, 2.45, 70, 128);
  cyl(land, 0xd49465, 0, -0.134, 0, 12, 0.255, 12, 80);
  circle(land, stone, 10.8, 1.7, 0.019);
  circle(land, slate, 9.8, 0.088);
  circle(land, 0xeeb37b, 25, 3.43, 0.021);
  circle(land, stone, 25, 0.085, 0.026);
  circle(land, stone, 65.15, 5.1);
  for (let j = 0; j < 120; j++) {
    const pos = radial((j * tau) / 120, 69.2);
    let post = box(land, stone, pos.x, 0.46, pos.z, 3.76, 0.97, 0.59);
    post.rotation.y = (j * tau) / 120;
  }
  const center = monument(root);
  const asset = import.meta.env.VITE_MONUMENT_URL;
  if (asset)
    import("three/addons/loaders/GLTFLoader.js")
      .then(async ({ GLTFLoader }) => {
        const { scene } = await new GLTFLoader().loadAsync(asset);
        scene.traverse((o) => {
          if (o.isMesh) o.castShadow = o.receiveShadow = true;
        });
        center.clear();
        center.add(scene);
      })
      .catch((e) => console.warn("Using the built-in sculpture", e));
  block(V(), 4.43, 8.5);
  targets.push({ p: V(), range: 7.2, label: "Meet Aman", kind: "about" });
  for (let i = 0; i < 7; i++) {
    const a = angle(i),
      sector = group(root);
    sector.rotation.y = a;
    const path = group(sector);
    avenue(path, i);
    for (let s of [-1, 1]) {
      for (let d of [14, 22]) {
        lamp(path, 3.39 * s, d * -1);
        block(radial(a, d).add(radial(a - pi / 2, 3.39 * s)), 0.205, 3);
      }
      const x = s * 4.82;
      for (let j = 0; j < 4; j++) {
        let z = -16.6 - j * 0.179;
        box(path, 0x995136, x, 0.51, z, 2.9, 0.097, 0.144);
      }
      for (let k of [-1, 1])
        box(path, slate, x + k, 0.23, -16.85, 0.128, 0.54, 0.64);
      box(path, 0x985039, x, 0.87, -17.17, 2.86, 0.43, 0.109);
      const bench = radial(a, 16.86).add(radial(a - pi / 2, x));
      block(bench, 1.04, 1.11);
      targets.push({
        kind: "bench",
        p: bench,
        stop: bench.clone().add(radial(a, -1.98)),
        yaw: a,
        label: "Sit Down",
        range: 2.72,
        key: "bench" + i + "-" + s,
      });
      block(site(i, 30.34).add(radial(a - pi / 2, 5.52 * s)), 0.5, 6);
      block(site(i, 32.89).add(radial(a - pi / 2, 3.36 * s)), 0.23, 3);
    }
    sign(
      path,
      roads[i].toUpperCase(),
      0,
      0.055,
      -14.42,
      4.61,
      1.13,
      "#763d37",
    ).rotation.x = -pi / 2;
    sign(path, "↑", 0, 0.055, -16.16, 1.34, 1.37, "#763d37").rotation.x =
      -pi / 2;
    box(path, slate, -3.21, 1.25, -19, 0.13, 2.5, 0.13);
    sign(
      path,
      roads[i].toUpperCase(),
      -3.17,
      2.42,
      -18.85,
      3.21,
      0.66,
      "#ffe7aa",
      "#203448",
    );
    block(radial(a, 19).add(radial(a + pi / 2, 3.21)), 0.24, 3);
    bake(path);
    const portal = house(sector, i);
    portal.base.position.z -= shifts[i];
    districts.push(portal);
    for (let k = -2; k <= 2; k++)
      block(site(i, 40.7).add(radial(a + pi / 2, k * 2.65)), 5.19, 12);
    targets.push({
      p: site(i, 35),
      range: 4.7,
      label: "Open " + projects[i][0],
      kind: "door",
      i,
    });
    const garden = group(root);
    garden.rotation.y = a + pi / 7;
    for (let j = 0; j < 26; j++) {
      let d = 12.95 + r() * 34;
      if (Math.abs(d - 25) < 3 || i === 5 || (i === 2 && d > 25) || d > 45.2)
        continue;
      let x = (r() - 0.5) * (d < 21 ? 3 : 8.4);
      const pos = radial(a + pi / 7, d).add(radial(a + pi / 7 - pi / 2, x));
      if (
        lagoon(pos.x, pos.z) ||
        terrainHeight(pos.x, pos.z) > 0.01 ||
        targets.some((o) => o.p.distanceTo(pos) < 3.4)
      )
        continue;
      if (j < 7) {
        tree(garden, x, -d, 0.94 + r() * 0.69, i % 3 === 0, r, i % 3 === 2);
        block(pos, 0.42, 5);
      } else if (j < 14) {
        pine(garden, x, -d, 0.76 + r());
        block(pos, 0.31, 4);
      } else if (!encounter(pos.x, pos.z))
        ell(garden, 0x608355, x, 0.46, -d, 1.23, 0.81, 1.08, true);
    }
    for (let j = 0; j < 96; j++) {
      const d = 13 + r() * 35;
      if (Math.abs(d - 25) < 2.3 || d > 46) continue;
      const x = (r() - 0.5) * (0.72 * d - 5.3);
      if ((i === 5 || i === 2) && Math.abs(x) < 2.56) continue;
      const patch = V(x, 0, -d).applyAxisAngle(V(0, 1, 0), garden.rotation.y);
      if (lagoon(patch.x, patch.z) || encounter(patch.x, patch.z)) continue;
      ell(
        garden,
        j % 3 ? 0xa0ad56 : 0xffb555,
        x,
        0.11,
        -d,
        0.103,
        0.168,
        0.102,
        true,
      );
    }
    bake(garden);
    balloons.push(
      balloon(
        root,
        ...[Math.sin(a) * 73, 13 + r() * 20, Math.cos(a) * 73],
        i % 2 ? 0xbe4b50 : 0x156d78,
      ),
    );
  }
  bake(land, false);
  const transit = landmarks(root, targets, block);
  const outdoors = scenery(root, targets, block);
  const city = group(root);
  for (let j = 0; j < 120; j++) {
    const a = r() * tau,
      d = 81 + r() * 29,
      h =
        (4 + r() * 24) *
        (Math.cos(a) < 0 && Math.abs(Math.sin(a) - 0.31 * Math.cos(a)) < 0.24
          ? 0.44
          : 1);
    let g = group(city, Math.cos(a) * d, h / 2 - 2, Math.sin(a) * d);
    g.rotation.y = -a;
    box(g, [0x556589, 0xae7e80, 0x427582, 0x5d5379][j % 4], 0, 0, 0, 5, h, 6);
    for (let k = 1; k < h / 2; k++)
      box(
        g,
        k % 2 ? lit(0xfabc73) : 0x293e5e,
        -2.52,
        -h / 2 + k * 2,
        0,
        0.04,
        0.55,
        4.31,
      );
  }
  bake(city, false);
  const dust = new T.BufferGeometry(),
    xyz = [];
  for (let j = 0; j < 1500; j++)
    xyz.push(r() * 94 - 47, r() * 16, r() * 94 - 47);
  dust.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  const stars = new T.Points(
    dust,
    new T.PointsMaterial({
      color: 0xffec8c,
      size: 0.069,
      transparent: true,
      opacity: 0.84,
    }),
  );
  root.add(stars);
  return {
    root,
    blocks,
    targets,
    limit: 68.25,
    surface,
    sunset(value) {
      golden = value;
    },
    terrainHeight,
    restricted: (x, z) => inCanal(x, z) || lagoon(x, z),
    animate(t, forming = 1, opening = -1, elapsed = 0, altitude = 0) {
      const grow = ease(forming);
      transit(t);
      outdoors(t);
      const dt = Math.min(0.26, Math.max(0, t - previous));
      previous = t;
      if (golden || dusk > 0) {
        dusk = T.MathUtils.clamp(dusk + dt * (golden ? 0.077 : -0.32), 0, 1);
        sky.userData.sundown(dusk);
      }
      center.scale.setScalar(Math.max(0.001, grow));
      districts.forEach(({ base, animate }, i) => {
        base.position.y = -21 * (1 - grow);
        animate(t, i === opening ? elapsed : 0, altitude);
      });
      balloons.forEach((o, i) => {
        o.userData.rest ??= o.position.y;
        o.position.y = o.userData.rest + 0.53 * Math.sin(t + i);
      });
      stars.visible = altitude < 1.48;
      stars.rotation.y = t * 0.023;
      stars.position.y = Math.sin(t * 0.83);
    },
  };
}
