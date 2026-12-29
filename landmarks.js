import { V, group, cyl, box, sign, ell, lit, pi, tau, ring } from "./shapes";
import { stone } from "./surfaces";
import { circle, bake, pine } from "./landscape";
export const campusAngle = pi / 7;
export const campusPoint = (d) =>
  V(-Math.sin(campusAngle) * d, 0, -Math.cos(campusAngle) * d);
// The same water mask constrains manual movement and the route planner.
export function inCanal(x, z) {
  const d = x * x + z * z;
  if (d < 54.12 ** 2 || d > 58.21 ** 2) return false;
  const a = Math.atan2(x, z),
    step = tau / 12;
  return (
    Math.abs(Math.sin(a - Math.round(a / step) * step)) * Math.sqrt(d) > 1.57
  );
}
export function landmarks(root, targets, block) {
  const staticWorld = group(root),
    museum = group(staticWorld, 0, 0, 38.6);
  museum.rotation.y = pi;
  const rock = 0xf8c186,
    ink = 0x292942,
    litGold = lit(0xffce7a);
  box(museum, ink, 0, 4, 0, 13, 8, 8);
  for (let n = -3; n <= 3; n++) {
    box(museum, rock, 1.78 * n, 3.78, -4.067, 1.42, 5.93, 0.21);
    box(museum, ink, 1.78 * n, 3.78, -4.19, 1.25, 5.77, 0.045);
    box(museum, litGold, 1.78 * n, 3.94, -4.242, 0.105, 4.43, 0.048);
    ring(museum, litGold, 1.78 * n, 4.3, -4.25, 0.474, 0.043);
  }
  sign(museum, "HALL OF ACHIEVEMENTS", 0, 7.25, -4.21, 11.8, 0.953).rotation.y =
    pi;
  for (let j = -3; j <= 3; j++) {
    if (!j) continue;
    cyl(museum, rock, j * 1.9, 3.48, 4.31, 0.43, 6.96, 0.34);
    cyl(museum, ink, j * 1.9, 0.35, 4.31, 0.61, 0.7);
  }
  box(museum, rock, 0, 7.3, 4, 13.71, 1.49, 1.63);
  sign(museum, "HALL OF ACHIEVEMENTS", 0, 7.3, 4.84, 11.83, 1.13, "#372343");
  ell(museum, 0x368079, 0, 7, 0, 5.7, 4.84, 4.27);
  cyl(museum, rock, 0, 11.9, 0, 0.46, 2, 0.05);
  box(museum, litGold, 0, 2.4, 4.01, 2.69, 4.8, 0.22);
  box(museum, ink, 0, 2.39, 4.18, 2.4, 4.55, 0.23);
  sign(museum, "Λ M", 0, 2.68, 4.32, 2.16, 0.83);
  const approach = box(
    staticWorld,
    stone(0xefbb85, 1, true),
    0,
    0.005,
    22.68,
    4.9,
    0.023,
    23.32,
  );
  approach.castShadow = false;
  approach.geometry = approach.geometry.clone();
  const uv = approach.geometry.attributes.uv;
  for (let j = 0; j < uv.count; j++)
    uv.setXY(j, uv.getX(j) * 1.225, uv.getY(j) * 5.83);
  sign(
    staticWorld,
    "GALLERY",
    0,
    0.052,
    19,
    4.59,
    1.06,
    "#803938",
  ).rotation.set(-pi / 2, 0, pi);
  for (let j = -1; j <= 1; j++) block(V(j * 3.6, 0, 39), 4.85, 10);
  targets.push({
    p: V(0, 0, 34.64),
    range: 5.65,
    kind: "gallery",
    label: "Enter Hall of Achievements",
  });
  const campus = group(staticWorld);
  for (let j = -5; j <= 5; j++)
    for (let k = 0; k < 2; k++) {
      box(campus, ink, j * 1.245, 1.73 + 2.2 * k, -44.142, 1.1, 1.724, 0.197);
      box(
        campus,
        (j + k) % 3 === 0 ? litGold : 0x3e5a71,
        j * 1.245,
        1.73 + 2.2 * k,
        -44.25,
        0.962,
        1.588,
        0.027,
      );
    }
  sign(campus, "UIET   ·   CSJMU", 0, 5.63, -44.186, 9.49, 0.862).rotation.y =
    pi;
  campus.rotation.y = campusAngle;
  box(campus, rock, 0, 0.031, -31.1, 4.17, 0.029, 12.4);
  box(campus, 0xc05f43, 0, 3.18, -40.68, 14.16, 6.36, 6.88);
  box(campus, 0xffd3a3, 0, 6.38, -40.68, 14.53, 0.38, 7.25);
  for (const s of [-1, 1]) {
    const wing = group(campus, 5.55 * s, 0, -38);
    box(wing, 0xd37d4c, 0, 3.34, 0, 3.65, 6.68, 5.61);
    box(wing, ink, 0, 6.69, 0, 3.92, 0.23, 5.87);
    for (let i = -1; i <= 1; i++)
      for (let j = 0; j < 3; j++) {
        box(wing, ink, i, 1.19 + j * 1.91, 2.82, 0.68, 1.31, 0.1);
        box(wing, litGold, i, 1.23 + j * 1.91, 2.885, 0.54, 1.11, 0.025);
      }
    for (let j = 0; j < 2; j++)
      cyl(campus, rock, s * (1.79 + j * 1.32), 2.62, -36.21, 0.212, 5.24);
    block(
      campusPoint(39.2).add(
        V(5.05 * s, 0, 0).applyAxisAngle(V(0, 1, 0), campusAngle),
      ),
      4.31,
      7,
    );
  }
  cyl(campus, ink, 0, 6.23, -40, 2.52, 1.71, 2.52, 8);
  cyl(campus, 0x3d9189, 0, 7.91, -40, 2.88, 2, 0.3, 8);
  box(campus, ink, 0, 2, -37, 3.16, 4, 0.42);
  box(campus, ink, 0, 5.33, -36.22, 7.52, 1.37, 1.44);
  sign(campus, "UIET   /   CSJMU", 0, 5.34, -35.48, 6.53, 1.08);
  block(campusPoint(40.29), 4.72, 9);
  targets.push({
    p: campusPoint(35.37),
    range: 5.15,
    kind: "campus",
    label: "University campus",
  });
  // Outer canal, pedestrian crossings and the island rail loop
  circle(staticWorld, 0x278ca0, 56.2, 3.86, 0.047);
  for (const d of [54.18, 58.21]) circle(staticWorld, rock, d, 0.24, 0.061);
  for (let j = 0; j < 12; j++) {
    const g = group(staticWorld);
    g.rotation.y = (j * tau) / 12;
    box(g, 0xa8633c, 0, 0.072, 56.18, 4.3, 0.071, 4.54);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 5; k++)
        box(g, ink, s * 2, 0.486, 54.12 + k, 0.125, 0.84, 0.125);
      box(g, rock, s * 2, 0.871, 56.12, 0.17, 0.107, 4.29);
    }
  }
  // Lift the tracks above the outer promenade so a passing train clears walkers.
  for (let i = 0; i < 96; i++) {
    const a = (tau * i) / 96;
    box(
      staticWorld,
      0x914a2e,
      64.11 * Math.sin(a),
      3.93,
      64.11 * Math.cos(a),
      4.28,
      0.34,
      1.99,
    ).rotation.y = a;
  }
  for (const d of [63.7, 64.54]) circle(staticWorld, ink, d, 0.1, 4.13);
  for (let j = 0; j < 36; j++) {
    const a = (tau * (j + 0.5)) / 36,
      x = Math.sin(a) * 64.11,
      z = Math.cos(a) * 64.11;
    cyl(staticWorld, ink, x, 2, z, 0.247, 4.2, 0.337, 8);
    block(V(x, 0, z), 0.31, 4.2);
  }
  bake(staticWorld);
  return () => {};
}
