import * as T from "three";
import {
  V,
  pi,
  tau,
  group,
  mesh,
  box,
  rod,
  ring,
  sign,
  cyl,
  rand,
  contactShadow,
} from "./shapes";
import { bake } from "./landscape";
import { stone, brass } from "./surfaces";

export const pioneers = [
  {
    name: "Nikola Tesla",
    text: "A wound coil recalls Tesla’s experiments with high-frequency electricity. His induction motor helped put alternating current to work.",
    x: -2.89,
    z: -0.17,
    turn: 0.18,
    scale: 2.58,
  },
  {
    name: "Srinivasa Ramanujan",
    text: "The notebook commemorates the thousands of mathematical results Ramanujan recorded, including his work on infinite series and partitions.",
    x: -0.98,
    z: 0.63,
    turn: 0.064,
    scale: 2.45,
  },
  {
    name: "Albert Einstein",
    text: "A slate bears the mass–energy relation from special relativity. Einstein also explained how light can eject electrons from a material.",
    x: 0.98,
    z: 0.63,
    turn: -0.065,
    scale: 2.42,
  },
  {
    name: "Ada Lovelace",
    text: "The brass gear and punched cards evoke the Analytical Engine. Lovelace described how the machine could calculate Bernoulli numbers.",
    x: 2.89,
    z: -0.17,
    turn: -0.18,
    scale: 2.48,
  },
];
const cast = 0xaa7350,
  edge = 0xe6aa62,
  hair = 0x5b392c,
  coat = 0x66483a,
  shirt = 0xcf9d70,
  ink = 0x2d2423;
const oval = new T.SphereGeometry(1, 14, 10);
const bronze = new T.MeshStandardMaterial({
  vertexColors: true,
  metalness: 0.67,
  roughness: 0.41,
});
function volume(p, m, x, y, z, w, h, d) {
  const o = mesh(p, oval, m, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
// Elliptical cross sections, with optional vertical fluting for draped fabric.
function form(p, m, sections, fold = 0) {
  const pos = [],
    indices = [],
    n = fold ? 60 : 24;
  sections.forEach(([y, w, d, z = 0, x = 0], j) => {
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n,
        f = 1 + fold * Math.cos(a * 12 + y * 2);
      pos.push(x + w * Math.sin(a) * f, y, z + d * Math.cos(a) * f);
      if (j) {
        const l = (j - 1) * n + i,
          r = (j - 1) * n + ((i + 1) % n);
        indices.push(l, r, l + n, l + n, r, r + n);
      }
    }
  });
  const geom = new T.BufferGeometry();
  geom.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return mesh(p, geom, m, 0, 0, 0);
}
function line(p, m, r, ...path) {
  const curve = new T.CatmullRomCurve3(path.map((a) => V(...a)));
  return mesh(
    p,
    new T.TubeGeometry(curve, Math.max(6, path.length * 2), r, 6, false),
    m,
    0,
    0,
    0,
  );
}
function lock(parent, color, r, ...points) {
  const curve = new T.CatmullRomCurve3(points.map((point) => V(...point)));
  const g = new T.TubeGeometry(curve, 9, r, 6, false);
  const v = g.attributes.position;
  for (let j = 0; j <= 9; j++) {
    const core = curve.getPointAt(j / 9),
      radius = 1 - 0.99 * (j / 9) ** 2;
    for (let k = 0; k < 7; k++) {
      const index = j * 7 + k;
      const pt = V()
        .fromBufferAttribute(v, index)
        .lerp(core, 1 - radius);
      v.setXYZ(index, ...pt);
    }
  }
  g.computeVertexNormals();
  return mesh(parent, g, color, 0, 0, 0);
}
function face(parent, i) {
  const h = group(parent, 0, 1.637, 0.014),
    ada = i === 3,
    einstein = i === 2;
  h.rotation.y = [0.16, -0.16, 0.17, -0.18][i];
  h.rotation.x = [-0.04, 0.115, 0.025, -0.03][i];
  h.scale.x = [0.93, 1.09, 1.06, 0.94][i];
  form(h, cast, [
    [-0.029, 0.001, 0.001, 0.052],
    [-0.024, 0.045, 0.05, 0.052],
    [0.015, 0.081, 0.085, 0.022],
    [0.092, 0.113, 0.107, 0.008],
    [0.14, 0.111, 0.105],
    [0.19, 0.108, 0.107],
    [0.241, 0.091, 0.091],
    [0.275, 0.052, 0.057],
    [0.286, 0.001, 0.001],
  ]);
  for (const s of [-1, 1]) {
    volume(h, cast, s * 0.109, 0.104, 0, 0.022, 0.043, 0.024).rotation.z =
      -s * 0.16;
    volume(h, hair, s * 0.116, 0.106, 0.018, 0.01, 0.024, 0.007);
    const eye = group(h, s * 0.046, 0.114, 0.095);
    eye.rotation.y = s * 0.35;
    volume(eye, hair, 0, 0, 0, 0.031, 0.012, 0.011);
    volume(eye, shirt, 0, 0, 0.004, 0.025, 0.008, 0.01);
    volume(eye, ink, 0, 0, 0.012, 0.009, 0.008, 0.004);
    line(
      eye,
      cast,
      0.005,
      [-0.029, 0, 0.004],
      [0, 0.009, 0.012],
      [0.029, 0, 0.004],
    );
    line(
      eye,
      einstein ? shirt : hair,
      einstein ? 0.009 : 0.006,
      [-s * 0.033, 0.017, 0.008],
      [0, 0.026, 0.012],
      [s * 0.033, 0.016, 0],
    );
    if (einstein) {
      line(
        eye,
        hair,
        0.002,
        [-s * 0.014, -0.013, 0.009],
        [0.012, -0.016, 0.005],
        [s * 0.032, -0.009, 0],
      );
      line(
        h,
        coat,
        0.002,
        [s * 0.022, 0.065, 0.118],
        [s * 0.041, 0.047, 0.1],
        [s * 0.048, 0.019, 0.09],
      );
    }
  }
  form(h, cast, [
    [0.052, 0.009, 0.009, 0.118],
    [0.065, 0.021, 0.021, 0.121],
    [0.086, 0.014, 0.02, 0.113],
    [0.143, 0.01, 0.009, 0.103],
  ]);
  line(
    h,
    hair,
    0.003,
    [-0.038, 0.031, 0.104],
    [0, 0.03, 0.111],
    [0.038, 0.031, 0.104],
  );
  volume(h, cast, 0, 0.023, 0.108, 0.026, 0.006, 0.005);
  if (i === 0 || einstein)
    for (const s of [-1, 1]) {
      const tuft = volume(
        h,
        einstein ? shirt : hair,
        s * 0.024,
        0.045,
        0.113,
        einstein ? 0.041 : 0.029,
        einstein ? 0.015 : 0.008,
        0.012,
      );
      tuft.rotation.z = -s * (einstein ? 0.44 : 0.23);
    }
  // Each silhouette is distinct even at the third-person camera distance.
  const c = einstein ? 0xbd926b : hair;
  volume(h, c, 0, 0.215, -0.022, 0.119, 0.092, 0.114);
  volume(h, c, 0, 0.148, -0.065, 0.112, 0.118, 0.077);
  if (einstein) {
    const random = rand(81);
    for (const s of [-1, 1]) {
      volume(h, c, s * 0.116, 0.189, -0.019, 0.051, 0.108, 0.101).rotation.z =
        s * 0.28;
      for (let j = 0; j < 19; j++) {
        const a = j / 18,
          d = 0.034 + random() * 0.03,
          x = 0.104 + 0.038 * Math.sin(a * 3.6);
        const y = 0.084 + 0.16 * a,
          z = -0.014 + 0.052 * Math.sin(j * 1.8);
        lock(
          h,
          j % 3 ? c : shirt,
          0.012 + random() * 0.01,
          [s * 0.082, y + 0.024, z],
          [s * x, y + 0.034, z + 0.024],
          [s * (x + d * 0.63), y + 0.028 + a * 0.013, z],
          [s * (x + d), y + 0.079 * a - 0.021, z - 0.017],
        );
      }
      for (let j = 0; j < 4; j++)
        line(
          h,
          shirt,
          0.005,
          [0, 0.046 - j * 0.004, 0.126],
          [s * 0.032, 0.044 - j * 0.005, 0.128],
          [s * 0.059, 0.021 - j * 0.004, 0.108],
        );
    }
    for (let j = 0; j < 8; j++)
      lock(
        h,
        j % 2 ? shirt : c,
        0.011,
        [-0.091, 0.254, 0.065 - j * 0.01],
        [-0.024, 0.299, 0.033 - j * 0.01],
        [0.074, 0.316, 0.011 - j * 0.01],
        [0.103, 0.306, -j * 0.01],
      );
  } else if (ada) {
    volume(h, hair, 0, 0.168, -0.128, 0.096, 0.093, 0.071);
    for (const s of [-1, 1]) {
      volume(h, hair, s * 0.065, 0.232, 0.031, 0.069, 0.068, 0.086).rotation.z =
        s * 0.58;
      for (let j = 0; j < 6; j++) {
        const a = j * 0.68;
        line(
          h,
          j === 3 ? coat : hair,
          0.021,
          [s * 0.108, 0.217, 0.068],
          [s * (0.14 + 0.012 * Math.sin(a)), 0.133, 0.048 - j * 0.011],
          [
            s * (0.138 + 0.013 * Math.cos(a)),
            0.062 - j * 0.005,
            0.057 - j * 0.011,
          ],
          [s * 0.107, 0.05 - j * 0.006, 0.033],
        );
      }
      volume(h, edge, s * 0.12, 0.021, 0.059, 0.014, 0.021, 0.013);
    }
    line(
      h,
      edge,
      0.007,
      [-0.116, 0.205, 0.055],
      [-0.073, 0.278, 0.081],
      [0, 0.301, 0.076],
      [0.073, 0.278, 0.081],
      [0.116, 0.205, 0.055],
    );
  } else {
    volume(
      h,
      hair,
      0,
      0.245,
      0.037,
      0.116,
      i === 1 ? 0.083 : 0.061,
      0.083,
    ).rotation.z = i === 1 ? 0.2 : -0.04;
    for (let j = 0; j < 11; j++) {
      const a = j / 10,
        x = -0.106 + 0.205 * a,
        y = 0.197 + 0.028 * Math.sin(pi * a);
      const sweep = (i === 0 ? -0.038 : 0.035) * Math.sin(pi * a);
      const lift = i === 1 ? 0.092 : 0.06;
      line(
        h,
        j % 4 ? hair : coat,
        0.009,
        [x, y, 0.074 - 0.51 * Math.abs(x)],
        [x + sweep, y + 0.033, 0.118 - 0.46 * Math.abs(x)],
        [x + sweep, y + lift, 0.071],
        [x * 0.8, y + lift + 0.012, -0.009],
      );
    }
    for (const s of [-1, 1])
      volume(h, hair, s * 0.099, 0.172, 0.01, 0.017, 0.057, 0.052);
  }
}
function clothes(p, i) {
  const dress = i === 3;
  cyl(p, cast, 0, 1.595, 0, 0.073, 0.19, 0.076);
  if (dress) {
    form(
      p,
      coat,
      [
        [0, 0.001, 0.001],
        [0.001, 0.327, 0.301, -0.04],
        [0.11, 0.34, 0.311, -0.043],
        [0.47, 0.294, 0.261, -0.02],
        [0.82, 0.222, 0.192],
        [1.09, 0.118, 0.093],
        [1.154, 0.109, 0.085],
        [1.4, 0.184, 0.125],
        [1.517, 0.213, 0.107],
        [1.57, 0.09, 0.07],
      ],
      0.04,
    );
    for (const y of [0.068, 0.1])
      form(
        p,
        edge,
        [
          [y, 0.345, 0.32, -0.041],
          [y + 0.01, 0.345, 0.32, -0.041],
        ],
        0.04,
      );
    volume(p, edge, 0, 1.13, 0, 0.132, 0.012, 0.095);
    line(
      p,
      shirt,
      0.024,
      [-0.207, 1.515, 0],
      [-0.103, 1.481, 0.11],
      [0, 1.422, 0.129],
      [0.103, 1.481, 0.11],
      [0.207, 1.515, 0],
    );
    volume(p, edge, 0, 1.442, 0.14, 0.026, 0.034, 0.015);
  } else {
    for (const s of [-1, 1]) {
      const leg = group(p, s * 0.101, 0, s * 0.054);
      leg.rotation.z = -s * 0.025;
      form(leg, coat, [
        [0.078, 0.064, 0.074],
        [0.13, 0.089, 0.098],
        [0.17, 0.072, 0.089],
        [0.47, 0.078, 0.084, 0.016],
        [0.55, 0.086, 0.094, 0.018],
        [0.61, 0.074, 0.092],
        [0.883, 0.103, 0.124, -s * 0.046],
        [1.022, 0.092, 0.107, -s * 0.054],
      ]);
      volume(leg, hair, 0, 0.071, 0.054, 0.084, 0.068, 0.166).rotation.y =
        s * 0.15;
      volume(leg, ink, 0, 0.031, 0.055, 0.086, 0.028, 0.168).rotation.y =
        s * 0.15;
    }
    form(p, coat, [
      [0.793, 0.002, 0.001],
      [0.81, 0.231, 0.156],
      [0.984, 0.215, 0.155],
      [1.153, 0.186, 0.136],
      [1.4, 0.233, 0.151],
      [1.495, 0.247, 0.139],
      [1.551, 0.217, 0.11],
      [1.592, 0.082, 0.074],
    ]);
    form(p, shirt, [
      [1.18, 0.003, 0.008, 0.141],
      [1.46, 0.077, 0.055, 0.106],
      [1.515, 0.083, 0.052, 0.094],
      [1.56, 0.084, 0.05, 0.06],
      [1.59, 0.076, 0.068, 0.015],
    ]);
    // Faceted, notched lapels hug the chest and fold out over the jacket.
    for (const s of [-1, 1]) {
      const fold = (m, ...vertices) => {
        const g = new T.BufferGeometry();
        const points = vertices.map(([x, y, z]) => V(s * x, y, z));
        g.setFromPoints(points);
        const indices = [];
        for (let j = 1; j < points.length - 1; j++)
          indices.push(...(s > 0 ? [0, j + 1, j] : [0, j, j + 1]));
        g.setIndex(indices);
        g.computeVertexNormals();
        mesh(p, g, m, 0, 0, 0);
      };
      fold(
        0x916346,
        [0.066, 1.582, 0.091],
        [0.144, 1.505, 0.123],
        [0.093, 1.478, 0.155],
        [0.06, 1.45, 0.166],
      );
      fold(
        0x795140,
        [0.06, 1.46, 0.166],
        [0.142, 1.456, 0.128],
        [0.089, 1.358, 0.156],
        [0, 1.161, 0.147],
      );
      fold(
        shirt,
        [0.004, 1.517, 0.163],
        [0.071, 1.578, 0.102],
        [0.061, 1.444, 0.174],
      );
      line(
        p,
        cast,
        0.003,
        [s * 0.066, 1.58, 0.089],
        [s * 0.061, 1.45, 0.168],
        [s * 0.045, 1.362, 0.166],
        [0, 1.161, 0.147],
      );
      box(p, hair, s * 0.13, 1.017, 0.129, 0.103, 0.025, 0.013);
    }
    for (let j = 0; j < 3; j++)
      volume(p, edge, 0.006, 1.153 - j * 0.102, 0.154, 0.013, 0.013, 0.009);
    volume(p, hair, 0, 1.504, 0.166, 0.026, 0.024, 0.019);
    if (i === 0)
      for (const s of [-1, 1])
        volume(p, hair, s * 0.038, 1.508, 0.167, 0.032, 0.027, 0.017);
    else
      form(p, hair, [
        [1.207, 0.001, 0.001, 0.151],
        [1.246, 0.031, 0.008, 0.156],
        [1.453, 0.014, 0.009, 0.17],
        [1.497, 0.019, 0.011, 0.17],
      ]);
  }
}
function arm(p, s, elbow, wrist, dress) {
  const shoulder = V(s * 0.214, 1.457, 0),
    bend = V(...elbow),
    hand = V(...wrist);
  volume(
    p,
    coat,
    ...shoulder,
    dress ? 0.118 : 0.086,
    dress ? 0.104 : 0.091,
    dress ? 0.13 : 0.097,
  );
  rod(p, coat, shoulder, bend, dress ? 0.11 : 0.087, 0.067, 16);
  volume(p, coat, ...bend, 0.07, 0.077, 0.079);
  rod(p, coat, bend, hand, 0.078, 0.057, 16);
  rod(p, shirt, hand.clone().lerp(bend, 0.16), hand, 0.059, 0.05, 16);
  volume(p, cast, ...hand, 0.05, 0.053, 0.041);
  volume(
    p,
    cast,
    hand.x - s * 0.02,
    hand.y + 0.039,
    hand.z + 0.016,
    0.04,
    0.017,
    0.02,
  ).rotation.z = -s * 0.47;
  for (let j = 0; j < 4; j++)
    volume(
      p,
      cast,
      hand.x - s * 0.035,
      hand.y + 0.023 - j * 0.017,
      hand.z + 0.029,
      0.042 - j * 0.003,
      0.011,
      0.015,
    ).rotation.z = -s * 0.12;
}
function token(p, i) {
  if (i === 0) {
    arm(p, -1, [-0.298, 1.104, 0.07], [-0.328, 1.222, 0.315]);
    arm(p, 1, [0.296, 1.132, 0], [0.043, 1.27, 0.22]);
    const coil = group(p, -0.333, 1.244, 0.32);
    cyl(coil, edge, 0, 0, 0, 0.102, 0.027);
    cyl(coil, hair, 0, 0.146, 0, 0.048, 0.27);
    for (let j = 0; j < 12; j++)
      cyl(coil, edge, 0, 0.04 + j * 0.02, 0, 0.055, 0.009);
    ring(coil, edge, 0, 0.287, 0, 0.083, 0.034).rotation.x = pi / 2;
  } else if (i === 1) {
    arm(p, -1, [-0.304, 1.079, 0.112], [-0.185, 1.222, 0.303]);
    arm(p, 1, [0.319, 1.131, 0.113], [0.152, 1.332, 0.304]);
    const book = group(p, 0, 1.242, 0.311);
    book.rotation.x = 0.51;
    for (const s of [-1, 1]) {
      const page = group(book, s * 0.107, 0, 0);
      page.rotation.z = s * 0.23;
      box(page, hair, 0, 0, 0, 0.229, 0.024, 0.277);
      box(page, shirt, 0, 0.028, 0, 0.212, 0.032, 0.26);
      for (let j = 0; j < 6; j++)
        box(page, coat, 0, 0.046, j * 0.031 - 0.083, 0.15, 0.004, 0.004);
    }
    rod(p, edge, V(0.105, 1.239, 0.36), V(0.204, 1.461, 0.284), 0.008);
  } else if (i === 2) {
    arm(p, -1, [-0.27, 1.076, 0.02], [-0.202, 1.021, 0.224]);
    arm(p, 1, [0.278, 1.134, 0.058], [0.181, 1.294, 0.237]);
    const slate = group(p, 0, 1.15, 0.244);
    slate.rotation.z = 0.085;
    box(slate, edge, 0, 0, 0, 0.461, 0.261, 0.035);
    box(slate, ink, 0, 0, 0.019, 0.426, 0.23, 0.009);
    sign(slate, "E = mc²", 0, 0, 0.025, 0.385, 0.126, "#ffe3af");
  } else {
    arm(p, -1, [-0.261, 1.15, 0.118], [-0.123, 1.226, 0.25], true);
    arm(p, 1, [0.303, 1.175, 0.074], [0.161, 1.113, 0.282], true);
    const wheel = group(p, 0.12, 1.24, 0.284);
    ring(wheel, edge, 0, 0, 0, 0.119, 0.016);
    for (let k = 0; k < 16; k++) {
      const tooth = group(wheel);
      tooth.rotation.z = (k * pi) / 8;
      box(tooth, edge, 0, 0.136, 0, 0.025, 0.024, 0.032);
      if (k % 2 === 0) box(tooth, cast, 0, 0.058, 0, 0.014, 0.106, 0.013);
    }
    volume(wheel, edge, 0, 0, 0, 0.029, 0.029, 0.016);
    const card = group(p, -0.128, 1.28, 0.262);
    card.rotation.z = -0.24;
    box(card, shirt, 0, 0, 0, 0.179, 0.115, 0.013);
    for (let k = 0; k < 15; k++)
      box(
        card,
        ink,
        ((k % 5) - 2) * 0.029,
        Math.floor(k / 5) * 0.024 - 0.026,
        0.01,
        0.012,
        0.014,
        0.006,
      );
  }
}
// Tint the casting once in object space. This keeps the bronze variation
// continuous at duplicated triangle corners and in the exported model.
function patina(statue) {
  const casting = statue.children.find((o) => o.material === bronze);
  const { position: v, color, normal } = casting.geometry.attributes;
  for (let k = 0; k < v.count; k++) {
    const x = v.getX(k),
      y = v.getY(k),
      z = v.getZ(k);
    const weather =
      Math.sin(41 * x + 17 * y - 36 * z) * Math.sin(63 * y + 23 * z + 19 * x);
    const up = normal.getY(k);
    const value = 0.96 + 0.1 * weather + 0.18 * up;
    const oxide = 0.034 * Math.max(0, weather - up * 0.7);
    color.setXYZ(
      k,
      color.getX(k) * value,
      color.getY(k) * value + oxide,
      color.getZ(k) * value + 0.9 * oxide,
    );
  }
}
export function monument(root) {
  const g = group(root);
  g.name = "Pioneers of discovery";
  const basalt = stone(0x393433, 3),
    marble = stone(0x756056, 2),
    trim = brass();
  for (const [y, r, h, m] of [
    [0.095, 4.39, 0.19, basalt],
    [0.21, 4.2, 0.04, trim],
    [0.33, 4.07, 0.2, marble],
    [0.445, 3.99, 0.031, trim],
    [0.49, 3.96, 0.064, basalt],
  ]) {
    cyl(g, m, 0, y, 0, r, h, r, 96);
  }
  pioneers.forEach(({ name, x, z, turn, scale }, i) => {
    const base = group(g, x, 0.522, z);
    base.rotation.y = turn;
    cyl(base, basalt, 0, 0.403, 0, 0.943, 0.799, 0.812, 12);
    cyl(base, trim, 0, 0.054, 0, 0.944, 0.031, 0.944, 12);
    cyl(base, trim, 0, 0.834, 0, 0.857, 0.091, 0.857, 12);
    cyl(base, marble, 0, 0.912, 0, 0.902, 0.084, 0.878, 12);
    const plate = group(base, 0, 0.433, 0.878);
    plate.rotation.x = -0.145;
    box(plate, trim, 0, 0, 0, 1.68, 0.489, 0.07, 0.03);
    box(plate, 0x201920, 0, 0, 0.043, 1.639, 0.439, 0.023);
    sign(plate, name, 0, 0.008, 0.06, 1.574, 0.277, "#ffe0a4");
    const statue = group(base, 0, 0.958, 0);
    statue.name = name;
    statue.scale.setScalar(scale);
    clothes(statue, i);
    face(statue, i);
    token(statue, i);
    bake(statue, true, bronze);
    patina(statue);
    contactShadow(statue, 0.64, 0.48, 0.92);
  });
  return g;
}
