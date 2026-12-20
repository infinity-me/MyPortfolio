import * as T from "three";
import {
  V,
  pi,
  tau,
  group,
  box,
  cyl,
  ell,
  ring,
  rod,
  glow,
  lit,
  sign,
  rand,
  mesh,
  curve,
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
import { exhibits } from "./exhibits";
import { projects } from "./projects";
import { colors } from "./portals";
import { radial } from "./plaza";
const palettes = [
  [0x4083bf, 0xffde9d, 0x4b9fa9, 0xdfbb90],
  [0x51316e, 0xfe9780, 0x7e7fbb, 0xac6c54],
  [0x125598, 0xfbe6c8, 0x288f99, 0x679655],
  [0x813949, 0xffcf7e, 0x9e657c, 0xedaf72],
  [0x0c0b34, 0x965192, 0x533977, 0x392f5e],
  [0x0e134b, 0x5454bc, 0x4e6bbd, 0x182454],
  [0x05273d, 0x339fa4, 0x328592, 0x183846],
];
export function dimension(i) {
  const root = new T.Group(),
    stage = group(root),
    blocks = [],
    targets = [],
    moving = [],
    r = rand(664 + i);
  const pal = palettes[i],
    color = colors[i],
    light = lit(color),
    cream = 0xffddad,
    ink = 0x202744,
    white = lit(0xfff3bd);
  landscape(root, pal, i + 71);
  const block = (x, z, size, h = 3) =>
    blocks.push({ p: V(x, 0, z), r: size, h });
  cyl(stage, pal[3], 0, -1.33, 0, 26, 2.64, 26, 96);
  circle(stage, light, 23, 0.12);
  const stations = [
    [-12, 0],
    [0, -13],
    [12, 0],
  ];
  function table(g, x, z, c) {
    box(g, c, x, 0.91, z, 3.45, 0.18, 1.41);
    for (let s of [-1, 1]) box(g, ink, x + s * 1.45, 0.41, z, 0.14, 0.88, 1.14);
  }
  function display(g, x, z, txt) {
    box(g, ink, x, 1.74, z, 1.81, 1.24, 0.16);
    box(g, 0x21606b, x, 1.74, z + 0.1, 1.63, 1, 0.045);
    sign(g, txt, x, 1.82, z + 0.13, 1.52, 0.54);
    for (let j = 0; j < 3; j++)
      box(
        g,
        j ? white : light,
        x - 0.47 + j * 0.45,
        1.42,
        z + 0.13,
        0.37,
        0.052,
        0.026,
      );
    box(g, ink, x, 1.03, z + 0.44, 1.26, 0.06, 0.43);
    for (let j = 0; j < 9; j++)
      box(g, cream, x - 0.52 + j * 0.13, 1.07, z + 0.44, 0.099, 0.025, 0.18);
  }
  function bookshelf(g, x, z) {
    box(g, 0x462531, x, 2.3, z, 4, 4.6, 0.73);
    for (let j = 0; j < 5; j++) {
      box(g, cream, x, 0.41 + j * 0.84, z + 0.37, 4.2, 0.094, 0.47);
      for (let k = 0; k < 17; k++) {
        let h = 0.36 + r() * 0.35;
        box(
          g,
          [0xf18d60, 0x5c76c8, 0xeebd60, 0x39aba4][Math.floor(r() * 4)],
          x - 1.76 + k * 0.22,
          0.48 + h / 2 + j * 0.84,
          z + 0.43,
          0.2,
          h,
          0.29,
        );
      }
    }
  }
  function stand(g, x, z) {
    table(g, x, z, 0xae5235);
    for (let s of [-1, 1])
      box(g, ink, x + s * 1.6, 1.6, z - 0.55, 0.106, 3.2, 0.099);
    for (let k = 0; k < 9; k++)
      box(
        g,
        k % 2 ? cream : color,
        x - 1.68 + k * 0.42,
        3.13,
        z,
        0.423,
        0.246,
        2.73,
      ).rotation.x = 0.19;
    for (let k = 0; k < 24; k++)
      ell(
        g,
        [0xd23c37, 0xd49031, 0x669235][k % 3],
        x - 1.29 + (k % 8) * 0.37,
        1.19,
        z - 0.4 + Math.floor(k / 8) * 0.4,
        0.192,
        0.191,
        0.186,
        true,
      );
  }
  function tent(g, x, z) {
    for (let s of [-1, 1])
      box(g, color, x + s * 0.95, 1.34, z, 0.19, 3.46, 4.47).rotation.z =
        s * 0.62;
    box(g, ink, x, 0.84, z, 2.4, 1.66, 4.12);
  }
  function tower(g, x, z) {
    for (let j = 0; j < 6; j++) {
      box(g, ink, x, 0.57 + j * 1.17, z, 2.13, 1.11, 1.62);
      for (let k = 0; k < 4; k++)
        box(
          g,
          k === 0 ? white : light,
          x - 0.73 + k * 0.25,
          0.58 + j * 1.17,
          z + 0.83,
          0.12,
          0.12,
          0.05,
        );
      box(g, light, x + 0.53, 0.58 + j * 1.17, z + 0.83, 0.45, 0.04, 0.05);
    }
  }
  // Each dimension has its own silhouette, landmarks, collision field and playable exhibits.
  if (i === 0) {
    const clock = group(stage, 0, 0, -18.65);
    box(clock, cream, 0, 5, 0, 5.42, 10.1, 6.01);
    cyl(clock, 0xaf4327, 0, 11.19, 0, 4.65, 2.44, 0, 4).rotation.y = pi / 4;
    cyl(clock, ink, 0, 7.66, 3.09, 1.86, 0.17).rotation.x = pi / 2;
    cyl(clock, white, 0, 7.66, 3.19, 1.64, 0.1).rotation.x = pi / 2;
    for (let j = 0; j < 12; j++)
      box(
        clock,
        ink,
        1.42 * Math.sin((j * pi) / 6),
        7.66 + 1.42 * Math.cos((j * pi) / 6),
        3.26,
        0.12,
        0.22,
        0.03,
      ).rotation.z = (-j * pi) / 6;
    rod(clock, ink, V(0, 7.66, 3.28), V(-0.79, 8.12, 3.28), 0.08);
    rod(clock, ink, V(0, 7.66, 3.28), V(0.57, 8.76, 3.28), 0.051);
    block(0, -18.65, 3.08, 12);
    for (let s of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const g = group(stage, s * (4 + j * 4.2), 0, -17 + Math.abs(j) * 2);
        box(g, 0xb75d3f, 0, 4, 0, 4.12, 8, 5);
        for (let y of [2, 5.6]) {
          box(g, 0x477189, 0, y, 2.53, 2.88, 2.3, 0.17);
          box(g, cream, 0, y - 1.16, 2.69, 3.35, 0.18, 0.39);
          box(g, cream, 0, y, 2.64, 0.12, 2.39, 0.14);
          box(g, cream, 0, y + 0.42, 2.64, 2.9, 0.113, 0.12);
        }
        box(g, cream, 0, 8, 0, 4.32, 0.47, 5.39);
        block(g.position.x, g.position.z, 3.2, 8);
      }
    for (let s of [-1, 1])
      for (let j = 0; j < 3; j++) {
        table(stage, s * 5, 4 - j * 3, 0xa7512e);
        block(s * 5, 4 - j * 3, 1.54, 1);
        for (let k = 0; k <= j; k++) {
          box(
            stage,
            k % 2 ? 0xe3703a : 0x345791,
            s * 5 + 0.34,
            1.08 + k * 0.144,
            4 - j * 3,
            0.93,
            0.134,
            0.61,
          );
          box(
            stage,
            cream,
            s * 5 + 0.34,
            1.08 + k * 0.144,
            4.02 - j * 3,
            0.89,
            0.093,
            0.61,
          );
        }
      }
    for (let x of [-18, 18])
      for (let z of [-4, 4, 10]) {
        tree(stage, x, z, 1.65, false, r);
        block(x, z, 0.39);
      }
    for (let z of [7, 9, 11]) box(stage, cream, 0, 0.014, z, 10, 0.01, 0.059);
  } else if (i === 1) {
    box(stage, 0x96314c, 0, 0.025, 1, 9.65, 0.038, 13);
    for (let s of [-1, 1]) {
      box(stage, cream, s * 4.53, 0.049, 1, 0.147, 0.012, 12.48);
      for (let k = 0; k < 13; k++)
        box(
          stage,
          cream,
          s * 4.11,
          0.056,
          -4.44 + k * 0.92,
          0.38,
          0.023,
          0.38,
        ).rotation.y = pi / 4;
    }
    for (let k = 0; k < 5; k++)
      circle(stage, k % 2 ? cream : 0xd56c47, 1 + k * 0.45, 0.12, 0.06);
    for (let s of [-1, 1]) {
      for (let z of [-8, 10]) {
        const pot = group(stage, s * 8, 0, z);
        cyl(pot, cream, 0, 0.66, 0, 0.685, 1.32, 1);
        for (let j = 0; j < 12; j++) {
          let stem = group(pot, 0, 1.27, 0);
          stem.rotation.y = j * 2.4;
          ell(
            stem,
            j % 2 ? 0x286c62 : 0x81a55a,
            0.551,
            1.14 + r(),
            0,
            0.46,
            1.5,
            0.16,
          ).rotation.z = -r() * 0.79;
        }
        block(s * 8, z, 0.95);
      }
      lamp(stage, s * 6.33, 3.14);
      block(s * 6.33, 3.14, 0.23);
    }
    for (let n = -19; n < 20; n++)
      box(
        stage,
        0x753837,
        0,
        0.002,
        n,
        Math.sqrt(400 - n * n) * 2,
        0.012,
        0.026,
      );
    for (let j = 0; j < 12; j++) {
      let a = ((j - 5.5) * pi) / 8,
        g = group(stage, ...radial(a, 19));
      g.rotation.y = a;
      box(g, j % 2 ? 0xe89c76 : 0x367d7c, 0, 3.1, 0, 7.68, 6.2, 0.36);
      box(g, ink, 0, 3, 0.21, 4.6, 3.3, 0.11);
      box(g, 0x666b9c, 0, 3, 0.31, 4.33, 3, 0.11);
      box(g, cream, 0, 3, 0.41, 0.09, 3, 0.11);
      for (let s of [-1, 1])
        box(g, 0x91344d, s * 2.122, 3, 0.54, 0.79, 4.1, 0.38);
      box(g, cream, 0, 4.93, 0.48, 5.47, 0.14, 0.23);
      box(g, cream, 0, 1.37, 0.48, 5.31, 0.18, 0.5);
      block(g.position.x, g.position.z, 3.81, 6);
    }
    for (let s of [-1, 1]) {
      const couch = group(stage, s * 6.5, 0, 6);
      couch.rotation.y = (-s * pi) / 2;
      box(couch, 0x207669, 0, 0.52, 0, 4.4, 1, 1.89, 0.3);
      box(couch, 0x246463, 0, 1.11, -0.64, 4.4, 1.79, 0.78, 0.32);
      for (let x of [-1.32, 1.32])
        box(couch, 0xec9453, x, 1.4, 0.04, 1.01, 0.94, 0.5, 0.238).rotation.z =
          0.17 * x;
      block(s * 6.5, 6, 1.85, 2);
    }
  } else if (i === 2) {
    moving.push(balloon(root, -17, 11, -21, 0xcc5d2a));
    for (let j = 0; j < 37; j++) {
      let [x, , z] = radial(j * 2.4, 17 + r() * 7).toArray();
      pine(stage, x, z, 1 + r() * 2);
      block(x, z, 0.37, 6);
    }
    for (let s of [-1, 1]) {
      tent(stage, s * 8, 8);
      block(s * 8, 8, 2.1);
    }
    const fire = group(root, -3.6, 0, 1.7);
    for (let j = 0; j < 14; j++)
      ell(
        stage,
        0x716151,
        -3.6 + Math.sin(j * 0.45) * 1.21,
        0.23,
        1.7 + Math.cos(j * 0.45) * 1.21,
        0.43,
        0.35,
        0.419,
        true,
      );
    for (let j = 0; j < 8; j++)
      cyl(
        fire,
        j % 2 ? white : light,
        r() - 0.5,
        1,
        r() - 0.5,
        0.41,
        1 + r() * 1.81,
        0,
        6,
      );
    glow(fire, 0xff720e, 0, 1, 0, 6, 6, 0.83);
    block(-3.6, 1.7, 1.31);
    moving.push(fire);
    for (let j = 0; j < 140; j++) {
      const x = (r() - 0.5) * 33,
        z = (r() - 0.5) * 34;
      if (Math.abs(x) < 2 || Math.abs(z) < 3) continue;
      ell(stage, 0xbcc155, x, 0.124, z, 0.13, 0.223, 0.144, true);
      ell(
        stage,
        j % 3 ? 0xffdc7a : 0xe7706e,
        x,
        0.311,
        z,
        0.129,
        0.096,
        0.126,
        true,
      );
    }
  } else if (i === 3) {
    for (let j = 0; j < 14; j++) {
      let a = (j * tau) / 14;
      const g = group(stage, ...radial(a, 19));
      g.rotation.y = a;
      stand(g, 0, 0);
      block(g.position.x, g.position.z, 1.85);
    }
    for (let s of [-1, 1]) {
      curve(
        stage,
        ink,
        [V(-19, 8, 6 * s), V(0, 6, 6 * s), V(19, 8, 6 * s)],
        0.04,
      );
      for (let j = -8; j < 9; j++)
        ell(
          stage,
          j % 2 ? light : white,
          j * 2,
          5.7 + j * j * 0.022,
          6 * s,
          0.41,
          0.58,
          0.41,
          true,
        );
      for (let j = 0; j < 7; j++) {
        const k = group(stage, s * (5.3 + j * 1.13), 0, -6.6);
        k.rotation.y = r() * 0.36;
        const count = 1 + Math.floor(r() * 3);
        for (let n = 0; n < count; n++) {
          box(k, 0xba693c, 0, 0.55 + n, 0, 1, 0.97, 0.99);
          for (let h of [-1, 1])
            box(k, cream, h * 0.28, 0.55 + n, 0.51, 0.083, 0.97, 0.043);
        }
        block(k.position.x, k.position.z, 0.63, count);
      }
    }
  } else if (i === 4) {
    for (let j = 0; j < 240; j++) {
      let a = r() * tau,
        d = r() * 19;
      ell(
        stage,
        white,
        Math.sin(a) * d,
        0.044,
        Math.cos(a) * d,
        0.053,
        0.031,
        0.056,
        true,
      );
    }
    for (let d of [2, 3, 6, 8, 15]) circle(stage, lit(0xb575e1), d, 0.043);
    for (let s of [-1, 1])
      for (let j = 0; j < 5; j++) {
        const book = group(
          root,
          s * (4.9 + j * 1.5),
          3 + r() * 4,
          -4 + r() * 9,
        );
        box(book, 0xaa639f, 0, 0, 0, 1.29, 0.22, 1.74);
        box(book, cream, 0, 0.022, 0, 1.23, 0.111, 1.8);
        book.rotation.x = r() * pi;
        moving.push(book);
      }
    for (let j = 0; j < 21; j++) {
      let a = (j * tau) / 21;
      const g = group(stage, ...radial(a, 19));
      g.rotation.y = a;
      bookshelf(g, 0, 0);
      block(g.position.x, g.position.z, 2.12, 5);
    }
    const planet = group(root, 0, 10, -7);
    ell(planet, 0xca77af, 0, 0, 0, 3.42, 3.42, 3.42);
    ring(planet, white, 0, 0, 0, 5.25, 0.124).rotation.x = 1.24;
    planet.rotation.z = 0.36;
    moving.push(planet);
    for (let j = 0; j < 11; j++) {
      let a = r() * tau;
      tree(stage, Math.sin(a) * 23, Math.cos(a) * 23, 1.53, true, r);
    }
  } else if (i === 5) {
    for (let j = 0; j < 8; j++) {
      const d = 17 + j * 1.06;
      const ringWall = mesh(
        stage,
        new T.CylinderGeometry(d, d, 0.87, 64, 1, true),
        j % 2 ? ink : 0x383686,
        0,
        0.47 + j * 0.85,
        0,
      );
      ringWall.geometry = ringWall.geometry.toNonIndexed();
      ringWall.geometry.scale(-1, 1, 1);
      ringWall.geometry.computeVertexNormals();
      for (let k = 0; k < 80; k++) {
        let a = (tau * k) / 80;
        const chair = group(stage, ...radial(a, d + 0.53));
        chair.rotation.y = a;
        box(
          chair,
          k % 4 ? 0x6447ab : 0x449bd3,
          0,
          1.19 + j * 0.85,
          0,
          0.94,
          0.49,
          0.27,
        );
      }
      circle(stage, j % 2 ? light : 0x645bb1, d + 0.53, 1.1, 0.91 + j * 0.85);
    }
    for (let j = 1; j < 4; j++) circle(stage, light, j * 3, 0.108);
    for (let s of [-1, 1]) {
      box(stage, light, 0, 0.009, s * 4, 19, 0.014, 0.135);
      box(stage, white, s * 9, 0.021, 0, 0.158, 0.013, 8);
    }
    sign(stage, "QYRO   /   ARENA", 0, 9, -17, 19, 2.67, "#ffe7a1", "#24275d");
  } else {
    for (let j = 0; j < 20; j++) {
      let a = (j * tau) / 20;
      const g = group(stage, ...radial(a, 18));
      g.rotation.y = a;
      tower(g, 0, 0);
      block(g.position.x, g.position.z, 1.44, 7);
    }
    for (let j = -8; j <= 8; j++) {
      let d = 2 * Math.sqrt(576 - j * j * 6.25);
      for (let k = 0; k < 2; k++)
        box(
          stage,
          light,
          k ? 0 : j * 2.5,
          0.006,
          k ? j * 2.5 : 0,
          k ? d : 0.017,
          0.012,
          k ? 0.017 : d,
        );
    }
    const constellation = group(root, 0, 7, -4);
    for (let j = 0; j < 25; j++) {
      let point = V(r() - 0.5, r() - 0.5, r() - 0.5)
        .normalize()
        .multiplyScalar(3.6);
      rod(constellation, light, V(), point, 0.027);
      ell(constellation, white, ...point, 0.184, 0.184, 0.184);
    }
    ell(constellation, light, 0, 0, 0, 0.83, 0.83, 0.83);
    moving.push(constellation);
  }
  stations.forEach(([x, z], n) => {
    const p = V(x, 0, z),
      g = group(stage, x, 0, z);
    g.rotation.y = Math.atan2(-x, -z + 0.001);
    circle(g, light, 3.71, 0.12);
    cyl(g, ink, 0, 0.13, 0, 2.22, 0.25, 2.22, 32);
    if (i === 0 || i === 1 || i === 6) {
      table(g, 0, 0, cream);
      display(
        g,
        0,
        0,
        [
          ["ID", "₹", "AI"],
          ["÷", "₹", "◆"],
          ["⌕", "AI", "MIC"],
        ][i === 6 ? 2 : i][n],
      );
      if (i === 6)
        for (let s of [-1, 1])
          ring(g, light, 0, 1.74, -0.91, 1.91 + s * 0.16, 0.04);
    }
    if (i === 2) {
      tent(g, 0, -0.62);
      lamp(g, -2, 1);
    }
    if (i === 3) stand(g, 0, 0);
    if (i === 4) bookshelf(g, 0, 0);
    if (i === 5) {
      cyl(g, light, 0, 0.86, 0, 1, 1.55, 0.7, 8);
      ell(g, white, 0, 2.47, 0, 0.85, 0.85, 0.85, true);
    }
    sign(
      g,
      exhibits[i][n][0].toUpperCase(),
      0,
      3.89,
      1.41,
      5.7,
      0.99,
      "#fff1c7",
      "#212340",
    );
    block(x, z, 2.02, 4.62);
    const marker = group(root, ...p);
    marker.visible = false;
    const ribbon = group(marker, 0, 0, 0);
    ribbon.rotation.y = g.rotation.y;
    sign(
      ribbon,
      "✓   EXPLORED",
      0,
      4.73,
      1.41,
      3.49,
      0.59,
      "#152d32",
      "#98f6cb",
    );
    circle(marker, lit(0x99ffd0), 3.48, 0.153, 0.041);
    targets.push({
      p,
      range: 5.75,
      label: exhibits[i][n][0],
      kind: "exhibit",
      n,
      marker,
    });
  });
  const entry = group(stage, 0, 0, 15);
  ring(entry, white, 0, 2.51, 0, 2.62, 0.116);
  sign(
    entry,
    "PLAZA",
    0,
    3.23,
    -0.22,
    3,
    0.66,
    "#ffdfaf",
    "#252342",
  ).rotation.y = pi;
  targets.push({
    p: V(0, 0, 15),
    range: 3.33,
    label: "Return to plaza",
    kind: "exit",
  });
  targets.push({
    p: V(0, 0, 9.65),
    range: 2.04,
    label: "Inside " + projects[i][0],
    kind: "info",
  });
  bake(stage);
  return {
    root,
    targets,
    blocks,
    limit: i === 5 ? 16.35 : 23.57,
    animate(t) {
      moving.forEach((o) => (o.rotation.y = t * 0.26));
    },
  };
}
