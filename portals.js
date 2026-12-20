import * as T from "three";
import icons from "./icons.json";
import { projects } from "./projects";
import {
  V,
  pi,
  tau,
  group,
  box,
  ell,
  cyl,
  rod,
  glow,
  sign,
  ring,
  lit,
  mesh,
  canvas,
  rand,
  ease,
  place,
} from "./shapes";
import { bake, tree, lamp } from "./landscape";
export const roads = [
  "Next.js",
  "Kotlin",
  "Three.js",
  "Electron",
  "React Native",
  "Socket.io",
  "Python",
];
export const colors = [
  0xe97748, 0x36ac99, 0xf3b857, 0xee734c, 0x9970cf, 0x4188db, 0x50bcb6,
];
const logos = [
  "Nextdotjs Typescript Postgresql Prisma",
  "Kotlin Jetpackcompose Supabase Android",
  "React Threedotjs Expo Typescript",
  "Electron Redis Nodedotjs Sqlite",
  "React Kotlin Android Sqlite",
  "Socketdotio Typescript Postgresql Nodedotjs",
  "Python Fastapi Scikitlearn Googlegemini",
];
const cache = {};
function leaf(name) {
  if (!cache[name]) {
    const map = canvas(128, 128, (c) => {
      c.fillStyle = "#ffefac";
      c.scale(5.33, 5.33);
      c.fill(new Path2D(icons[name]));
    });
    cache[name] = new T.SpriteMaterial({ map, depthWrite: false });
  }
  return new T.Sprite(cache[name]);
}
const stone = 0xffdcad,
  blue = 0x233451,
  glass = 0x335772,
  warm = lit(0xffdda1);
export function house(p, i) {
  const r = rand(i * 52 + 66),
    color = colors[i],
    base = group(p, 0, 0, -36),
    g = group(base);
  const h = [7.8, 6.6, 6.1, 5, 8.3, 6.6, 9][i];
  box(g, i === 5 || i === 6 ? blue : stone, 0, h / 2, -4.6, 13, h, 9.2);
  box(g, blue, 0, 0.39, -4.55, 13.4, 0.78, 9.26);
  box(g, color, 0, h - 0.15, -4.6, 13.7, 0.49, 9.74);
  for (let side of [-1, 1]) {
    for (let k = 0; k < 3; k++)
      for (let n = 0; n < (h > 6 ? 2 : 1); n++) {
        let x = side * (2.97 + k * 1.34),
          y = 1.95 + n * 2.82;
        box(g, blue, x, y, 0.05, 1.03, 1.99, 0.25);
        box(g, k === n ? warm : glass, x, y, 0.19, 0.83, 1.82, 0.08);
        box(g, blue, x, y, 0.25, 0.047, 1.84, 0.08);
        box(g, blue, x, y + 0.34, 0.25, 0.93, 0.058, 0.08);
        box(g, stone, x, y - 1, 0.26, 1.31, 0.16, 0.55);
      }
    for (let k = 0; k < 4; k++) {
      box(
        g,
        color,
        side * 6.54,
        h * 0.49,
        -1.23 - k * 2.2,
        0.17,
        h * 0.78,
        1.82,
      );
      box(
        g,
        glass,
        side * 6.66,
        h * 0.5,
        -1.23 - k * 2.2,
        0.13,
        h * 0.54,
        1.52,
      );
    }
  }
  // The railway, shore path and upper cameras also see the backs of the buildings.
  const rear = group(g, 0, 0, -9.22);
  rear.rotation.y = pi;
  const rows = h < 6 ? 1 : 2;
  for (let j = -4; j <= 4; j++) {
    const x = j * 1.365;
    if (Math.abs(j) === 4)
      box(rear, blue, x, 0.47 * h, 0.024, 0.17, 0.85 * h, 0.45);
    if (Math.abs(j) > 3) continue;
    for (let f = 0; f < rows; f++) {
      const y = ((h - 1.79) * (f + 0.51)) / rows + 0.68;
      const w = j === 0 ? 1.26 : 1.11;
      box(rear, blue, x, y, 0.085, w, 1.71, 0.19);
      box(
        rear,
        (i + j + f * 2) % 3 ? glass : warm,
        x,
        y,
        0.191,
        w - 0.13,
        1.51,
        0.023,
      );
      box(rear, blue, x, y + 0.28, 0.221, w, 0.05, 0.024);
      box(rear, stone, x, y - 0.88, 0.154, w + 0.08, 0.098, 0.39);
      if ((j + f + i) % 2 === 0) {
        box(rear, 0x734835, x, y - 0.76, 0.287, 0.89, 0.196, 0.238);
        for (let k = -2; k <= 2; k++)
          ell(
            rear,
            k % 2 ? 0x659957 : 0x397559,
            x + k * 0.167,
            y - 0.619,
            0.28,
            0.15,
            0.11,
            0.135,
            true,
          );
      }
    }
  }
  box(rear, blue, 0, h - 0.87, 0.12, 10.73, 1.027, 0.275);
  box(rear, color, 0, h - 1.34, 0.28, 10.84, 0.113, 0.167);
  sign(rear, projects[i][0].toUpperCase(), 0, h - 0.846, 0.269, 9, 0.84);
  for (let side of [-1, 1]) {
    box(rear, color, side * 6.11, h * 0.5, 0.021, 0.442, h - 0.81, 0.175);
    box(rear, warm, side * 5.44, h * 0.5, 0.269, 0.061, h - 0.85, 0.032);
  }
  if (i === 0) {
    for (let s of [-1, 1])
      for (let j = 0; j < 3; j++)
        cyl(g, stone, s * (2.55 + j * 1.83), 2.51, 0.87, 0.27, 5.02, 0.22);
    box(g, stone, 0, 5.03, 0.89, 13.41, 0.29, 0.79);
    box(g, 0xb55535, 0, 6.085, 0.27, 13.12, 1.9, 0.47);
    const roof = cyl(g, 0xc65c3d, 0, h + 0.95, -4.6, 9.8, 2, 0, 4);
    roof.rotation.y = pi / 4;
    roof.scale.z = 0.74;
    box(g, stone, 0, 8.5, -2, 3.41, 4.65, 3.5);
    cyl(g, blue, 0, 12, -2, 3.14, 2.4, 0, 4).rotation.y = pi / 4;
    cyl(g, warm, 0, 9.16, -0.15, 1.22, 0.16).rotation.x = pi / 2;
    rod(g, blue, V(0, 9.16, 0), V(0.62, 9.61, 0), 0.062);
    rod(g, blue, V(0, 9.16, 0), V(0, 10.04, 0), 0.06);
  } else if (i === 1 || i === 4) {
    for (let k = 0; k < 3; k++) {
      box(
        g,
        k % 2 ? color : blue,
        0,
        h + k * 0.26,
        -4.6,
        13.9 - 0.46 * k,
        0.25,
        10.46 - 0.48 * k,
      );
    }
    box(g, color, 1, h + 1.91, -5, 6, 3.1, 6);
    for (let j = 0; j < 5; j++)
      for (let z of [-1.95, -8.05])
        box(g, glass, j * 1.06 - 1.13, h + 1.91, z, 0.86, 2.42, 0.12);
    for (let s of [-1, 1]) {
      box(g, blue, s * 4.38, 3.54, 0.69, 4.4, 0.18, 1.7);
      for (let k = 0; k < 12; k++)
        box(g, color, s * (2.39 + 0.36 * k), 4, 1.43, 0.046, 0.92, 0.05);
      box(g, blue, s * 4.38, 4.51, 1.43, 4.38, 0.11, 0.12);
    }
    if (i === 4) {
      ell(g, 0x7c5ca0, -3, h + 1, -3.6, 3.3, 3.8, 3.3);
      ring(g, warm, -3, h + 1, -3.6, 4, 0.115).rotation.x = 1.1;
    }
  } else if (i === 2) {
    for (let s of [-1, 1]) {
      const roof = box(g, 0x256061, s * 3.6, h + 1.71, -4.6, 8.34, 0.55, 11.3);
      roof.rotation.z = -s * 0.51;
      for (let j = 0; j < 6; j++)
        box(
          g,
          0x874432,
          s * (0.59 + j * 1.1),
          h + 1.76 - j * 0.29,
          -0.13,
          0.96,
          3.61 - j * 0.58,
          0.4,
        );
    }
    cyl(g, blue, 0, 11, -2, 0.07, 4);
    box(g, color, 1, 12.3, -2, 2, 1, 0.1);
  } else if (i === 3) {
    for (let k = 0; k < 17; k++) {
      const x = (k - 8) * 0.78,
        c = k % 2 ? stone : color;
      box(g, c, x, 4.39, 0.97, 0.786, 0.18, 2.21).rotation.x = 0.29;
      box(g, c, x, 3.94, 2.02, 0.78, 0.45, 0.12);
    }
    for (let k = 0; k < 7; k++)
      box(g, 0xad5345, k * 1.68 - 5, 5.55, -5, 1.59, 1.11, 9.2);
  } else {
    for (let j = 0; j < 4; j++) {
      cyl(
        g,
        j % 2 ? blue : color,
        0,
        h + j * 0.33,
        -4.5,
        7.75 - j * 0.32,
        0.31,
        7.82 - j * 0.32,
        32,
      ).scale.z = 0.75;
    }
    if (i === 6)
      for (let j = 0; j < 5; j++)
        box(g, glass, 0, 11 + j * 1.87, -5.6, 9 - j, 1.76, 6 - j * 0.55);
    else ell(g, glass, 0, h + 0.73, -4.6, 6.65, 3.76, 4.61);
    for (let s of [-1, 1]) {
      box(g, blue, s * 6.68, h * 0.6, 0.17, 0.84, h * 1.2, 1);
      box(g, lit(color), s * 6.68, h * 0.6, 0.69, 0.21, h * 1.17, 0.12);
    }
  }
  // Twin recessed leaves and an illuminated lintel facing the approach.
  box(g, blue, 0, 1.95, 0.24, 4.23, 3.9, 0.63);
  box(g, lit(0xffb768), 0, 1.79, 0.575, 3.3, 3.6, 0.08);
  const pivot = [];
  for (let s of [-1, 1]) {
    const door = group(base, s * 1.583, 0, 0.66);
    pivot.push(door);
    box(door, 0x234058, -s * 0.791, 1.78, 0, 1.58, 3.56, 0.11);
    box(door, color, -s * 0.79, 1.82, 0.064, 1.24, 3.09, 0.026);
    box(door, glass, -s * 0.79, 2.01, 0.097, 1.07, 2.43, 0.04);
    box(door, warm, -s * 1.35, 1.49, 0.15, 0.062, 0.81, 0.081);
    box(g, warm, s * 1.754, 1.8, 0.59, 0.073, 3.6, 0.08);
    lamp(g, s * 3.36, 3.11);
    tree(g, s * 5.52, 5.66, 1.27, i % 2 === 0, r, true);
  }
  const sy = i === 3 ? 5.43 : 5.84;
  box(g, blue, 0, sy, 0.83, 8.37, 1.49, 0.48);
  box(g, color, 0, sy - 0.74, 0.83, 8.37, 0.078, 0.52);
  sign(g, projects[i][0].toUpperCase(), 0, sy, 1.08, 7.95, 1.19);
  bake(g);
  const list = logos[i].split(" "),
    leaves = [];
  for (let j = 0; j < 44; j++) {
    const s = j % 2 ? 1 : -1,
      a = r() * tau;
    const start = V(
      s * 5.52 + Math.cos(a) * 2.23,
      3.23 + r() * 3.17,
      5.66 + Math.sin(a) * 2.24,
    );
    let o = place(base, leaf(list[j % 4]), ...start);
    leaves.push({ o, start, delay: r() * 0.39, size: 0.22 + r() * 0.26 });
  }
  const halo = glow(base, 0xffbe57, 0, 1.9, 1, 8, 8, 0);
  const spiral = group(base, 0, 0, 3.32);
  for (let k = 0; k < 5; k++) {
    const points = [];
    for (let j = 0; j < 81; j++) {
      const y = j * 0.0675,
        a = y * 1.64 + (k * tau) / 5;
      points.push(
        V(
          Math.cos(a) * (0.68 + y * 0.368),
          y,
          Math.sin(a) * (0.68 + y * 0.368),
        ),
      );
    }
    const strand = mesh(
      spiral,
      new T.TubeGeometry(new T.CatmullRomCurve3(points), 95, 0.018, 5, false),
      new T.MeshBasicMaterial({
        color: k % 2 ? 0xffb649 : 0xffecb2,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
      0,
      0,
      0,
    );
    strand.castShadow = false;
  }
  spiral.visible = false;
  function animate(time, t = 0, altitude = 0) {
    const open = ease((t - 0.42) / 0.95);
    pivot[0].rotation.y = -open * 1.48;
    pivot[1].rotation.y = open * 1.48;
    halo.material.opacity = open * 0.99;
    const vanish = ease((t - 1.71) / 1.12);
    spiral.visible = t > 0.35;
    spiral.rotation.y = -t * 5.2;
    spiral.position.z = 3.32 - vanish * 2.48;
    spiral.scale.setScalar(
      Math.max(0.01, ease((t - 0.35) / 0.91) * (1 - vanish)),
    );
    for (const strand of spiral.children)
      strand.material.opacity = 0.48 * open * (1 - vanish);
    leaves.forEach(({ o, start, delay, size }, j) => {
      const detail = 1 - ease((altitude - 0.81 - (j % 4) * 0.13) / 0.49);
      o.visible = detail > 0.02;
      if (!o.visible) return;
      const u = ease((t - delay) / 1.2),
        shrink = ease((t - 1.71) / 1.12);
      const h = 0.19 + (j / 44) * 5.24 + Math.sin(j + t * 3) * 0.17;
      const a = h * 1.64 + ((j % 5) * tau) / 5 + t * 5.2,
        r = (0.68 + h * 0.368) * (1 - 0.93 * shrink);
      o.position.copy(start);
      o.position.y += Math.sin(time + j) * 0.124;
      o.position.lerp(
        V(
          Math.cos(a) * r,
          0.22 + h * (1 - shrink) + 1.6 * shrink,
          3.32 + Math.sin(a) * r - shrink * 2.48,
        ),
        u,
      );
      o.scale.setScalar(size * detail * (1 + u * 0.23) * (1 - 0.8 * shrink));
      o.material.rotation = Math.sin(time * 0.87 + (j % 4)) * 0.27 + t * 1.9;
    });
  }
  return { base, animate };
}
