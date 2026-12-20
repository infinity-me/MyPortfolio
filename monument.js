import * as T from "three";
import {
  V,
  group,
  mesh,
  rod,
  box,
  ell,
  ring,
  cyl,
  sign,
  lit,
  glow,
  curve,
  canvas,
  pi,
  tau,
  rand,
  contactShadow,
} from "./shapes";
import { sculpt } from "./sculpt";
import { bake } from "./landscape";
// Elliptical cross sections follow cloth seams, from the hem towards the shoulder.
function tailor(g, material, sections, fold = 0.018) {
  const a = [],
    idx = [],
    n = 36;
  sections.forEach(([y, x, z, w, d, tilt = 0], j) => {
    for (let i = 0; i < n; i++) {
      const angle = (tau * i) / n,
        c = Math.cos(angle),
        s = Math.sin(angle);
      const r =
        1 +
        fold *
          (Math.sin(7 * angle + j * 0.55) +
            0.4 * Math.cos(13 * angle - j * 0.6));
      a.push(
        x + c * w * r,
        y + tilt * c + fold * w * Math.sin(5 * angle),
        z + s * d * r,
      );
      const k = j * n + i,
        l = j * n + ((i + 1) % n);
      if (j) idx.push(k - n, k, l, l, l - n, k - n);
    }
  });
  const end = a.length / 3 - n;
  for (let i = 1; i < n - 1; i++)
    idx.push(0, i, i + 1, end, end + i + 1, end + i);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(a, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return mesh(g, geo, material, 0, 0, 0);
}
// The taper, bridge and rolled temples follow the white frames in the reference portrait.
function sunglasses(head) {
  const outline = new T.Shape();
  outline.moveTo(-0.045, 0.018);
  outline.quadraticCurveTo(-0.044, 0.031, 0, 0.032);
  outline.bezierCurveTo(0.037, 0.034, 0.049, 0.03, 0.048, 0.017);
  outline.bezierCurveTo(0.043, -0.024, 0.032, -0.03, 0.011, -0.03);
  outline.bezierCurveTo(-0.024, -0.031, -0.041, -0.026, -0.045, 0.018);
  const frame = new T.ExtrudeGeometry(outline, {
    depth: 0.008,
    curveSegments: 10,
    bevelThickness: 0.002,
    bevelSize: 0.0025,
    bevelSegments: 3,
  });
  const lens = new T.ExtrudeGeometry(outline, {
    depth: 0.003,
    curveSegments: 12,
    bevelThickness: 0.001,
    bevelSize: 0.0013,
    bevelSegments: 2,
  });
  const color = [],
    positions = lens.attributes.position;
  const tint = new T.Color(0x18131d),
    shade = new T.Color(0x603938);
  for (let i = 0; i < positions.count; i++) {
    let x = positions.getX(i),
      y = positions.getY(i);
    const glow = Math.exp(-(((x - y * 0.7 + 0.024) / 0.004) ** 2));
    const c = tint.clone().lerp(shade, 0.48 - 14 * y);
    c.addScalar(0.019 * glow);
    color.push(c.r, c.g, c.b);
  }
  lens.setAttribute("color", new T.Float32BufferAttribute(color, 3));
  const glass = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.18,
    metalness: 0.11,
  });
  const rim = 0xfff8ed;
  curve(
    head,
    rim,
    [V(-0.019, 0.036, 0.135), V(0, 0.038, 0.14), V(0.019, 0.036, 0.135)],
    0.0049,
  );
  for (const s of [-1, 1]) {
    const side = group(head, s * 0.054, 0.024, 0.118);
    side.rotation.set(-0.04, 0.238 * s, 0.056 * s);
    mesh(side, frame, rim, 0, 0, s < 0 ? 0.008 : 0).rotation.y = s < 0 ? pi : 0;
    mesh(side, lens, glass, 0.001 * s, -0.001, 0.009).scale.set(
      0.89 * s,
      0.819,
      1,
    );
    curve(
      head,
      rim,
      [
        V(0.095 * s, 0.042, 0.107),
        V(0.11 * s, 0.036, 0.078),
        V(0.11 * s, 0.014, -0.014),
        V(0.109 * s, 0.001, -0.028),
      ],
      0.0049,
    );
    ell(head, 0xcfb486, 0.097 * s, 0.04, 0.111, 0.0028, 0.0018, 0.0019);
  }
}
function portrait(g) {
  const skin = 0xbc7655,
    shirt = 0xfaf4ed,
    trouser = 0x222431,
    stitch = 0x373740,
    linen = 0xdfdad9;
  const head = group(g, 0.015, 1.636, 0.02);
  head.rotation.set(0.058, -0.085, -0.04);
  sculpt(head, skin, false, true);
  sunglasses(head);
  cyl(g, skin, 0.015, 1.495, 0, 0.065, 0.187, 0.063);
  tailor(g, shirt, [
    [0.842, 0.047, 0, 0.194, 0.132, 0.013],
    [0.88, 0.04, 0, 0.193, 0.139, -0.014],
    [0.937, 0.044, 0, 0.17, 0.123, 0.018],
    [0.96, 0.042, 0.005, 0.18, 0.133, -0.019],
    [1, 0.039, 0, 0.168, 0.125, 0.025],
    [1.02, 0.034, 0, 0.173, 0.13, 0.022],
    [1.06, 0.03, 0, 0.164, 0.118, -0.015],
    [1.16, 0.024, 0, 0.176, 0.126],
    [1.29, 0.018, 0, 0.208, 0.139],
    [1.378, 0.011, 0, 0.224, 0.117, 0.009],
    [1.428, 0.01, 0, 0.193, 0.099, 0.012],
    [1.466, 0.015, 0, 0.078, 0.074],
  ]);
  curve(
    g,
    linen,
    [
      V(0.043, 0.854, 0.136),
      V(0.034, 0.99, 0.131),
      V(0.024, 1.126, 0.126),
      V(0.018, 1.308, 0.141),
      V(0.017, 1.412, 0.104),
    ],
    0.006,
  );
  for (let i = 0; i < 7; i++)
    ell(
      g,
      0xd3cbc1,
      0.04 - i * 0.004,
      0.88 + i * 0.075,
      0.136 + 0.007 * Math.cos(i * 1.22),
      0.007,
      0.007,
      0.005,
    );
  for (const s of [-1, 1]) {
    const collar = box(
      g,
      shirt,
      0.015 + s * 0.06,
      1.449,
      0.067,
      0.071,
      0.115,
      0.015,
      0.006,
    );
    collar.rotation.set(-0.53, s * 0.47, s * 0.24);
    curve(
      g,
      linen,
      [
        V(0.017, 1.384, 0.118),
        V(0.014 + s * 0.049, 1.454, 0.089),
        V(0.015 + s * 0.066, 1.482, 0.011),
      ],
      0.006,
    );
    const x = s < 0 ? -0.265 : 0.313;
    tailor(g, shirt, [
      [1.094, x, 0.032, 0.074, 0.077],
      [1.132, x, 0.029, 0.083, 0.08, 0.013],
      [1.143, x, 0.025, 0.077, 0.076, -0.011],
      [1.19, x * 0.96, 0.009, 0.084, 0.081, 0.016],
      [1.214, x * 0.94, 0, 0.075, 0.082, -0.022],
      [1.258, x * 0.913, 0, 0.081, 0.087],
      [1.364, x * 0.794, 0, 0.083, 0.093],
      [1.42, x * 0.74, 0, 0.055, 0.059],
      [1.438, x * 0.715, 0, 0.024, 0.03],
    ]);
    cyl(g, linen, x, 1.111, 0.034, 0.08, 0.049, 0.084);
    cyl(g, shirt, x, 1.12, 0.034, 0.083, 0.043, 0.083);
  }
  const elbow = V(-0.265, 1.076, 0.049),
    wrist = V(-0.313, 1.044, 0.294);
  for (const [a, b] of [
    [elbow, wrist],
    [V(0.317, 1.08, 0.04), V(0.239, 0.895, 0.102)],
  ]) {
    ell(g, skin, ...a, 0.062, 0.067, 0.062);
    rod(g, skin, a, b, 0.063, 0.038, 24);
    ell(g, skin, ...b, 0.04, 0.042, 0.041);
  }
  ell(g, skin, 0.212, 0.866, 0.097, 0.045, 0.065, 0.039).rotation.z = -0.54;
  for (let j = 0; j < 3; j++)
    rod(
      g,
      j === 1 ? 0xfbb35a : 0x2f2531,
      V(0.25 + j * 0.006, 0.921 + j * 0.012, 0.092),
      V(0.254 + j * 0.006, 0.93 + j * 0.012, 0.09),
      0.046,
      0.046,
      24,
    );
  ell(g, skin, -0.311, 1.053, 0.337, 0.063, 0.027, 0.062);
  for (let i = 0; i < 4; i++) {
    const x = -0.349 + 0.024 * i;
    curve(
      g,
      skin,
      [V(x, 1.053, 0.356), V(x, 1.055, 0.402), V(x, 1.081, 0.43)],
      0.0117,
    );
  }
  curve(
    g,
    skin,
    [V(-0.312, 1.05, 0.328), V(-0.252, 1.057, 0.351), V(-0.228, 1.081, 0.38)],
    0.015,
  );
  tailor(g, trouser, [
    [0.73, 0.042, 0, 0.166, 0.122],
    [0.832, 0.048, 0, 0.203, 0.14],
    [0.938, 0.04, 0, 0.179, 0.123],
  ]);
  for (const s of [-1, 1]) {
    const cross = s < 0;
    const sections = cross
      ? [
          [0.125, 0.209, 0.154],
          [0.185, 0.195, 0.145],
          [0.253, 0.153, 0.128],
          [0.408, 0.077, 0.112],
          [0.475, 0.034, 0.099],
          [0.502, 0.031, 0.102],
          [0.559, 0.018, 0.091],
          [0.68, -0.032, 0.059],
          [0.81, -0.062, 0.018],
        ]
      : [
          [0.082, -0.03, -0.042],
          [0.143, -0.023, -0.04],
          [0.212, -0.008, -0.043],
          [0.38, 0.029, -0.057],
          [0.45, 0.053, -0.064],
          [0.48, 0.059, -0.071],
          [0.536, 0.073, -0.063],
          [0.673, 0.113, -0.054],
          [0.824, 0.145, -0.017],
        ];
    tailor(
      g,
      trouser,
      sections.map(([y, x, z], i) => [
        y,
        x,
        z,
        [0.061, 0.076, 0.071, 0.084, 0.088, 0.08, 0.089, 0.101, 0.108][i],
        [0.075, 0.084, 0.079, 0.082, 0.082, 0.076, 0.085, 0.099, 0.119][i],
        i % 2 ? 0.015 : -0.012,
      ]),
      0.029,
    );
    curve(
      g,
      stitch,
      sections.map(([y, x, z], i) => V(x + s * (0.062 + 0.005 * i), y, z)),
      0.0025,
    );
    const pocket = group(
      g,
      cross ? -0.112 : 0.21,
      0.665,
      cross ? 0.076 : -0.024,
    );
    pocket.rotation.set(0.1, s * 1.14, s * -0.35);
    box(pocket, trouser, 0, 0, 0.001, 0.135, 0.163, 0.031, 0.012);
    box(pocket, stitch, 0, 0.061, 0.021, 0.141, 0.049, 0.011, 0.005);
    for (let j of [-1, 1])
      ell(pocket, 0x585054, j * 0.041, 0.055, 0.029, 0.005, 0.005, 0.003);
    const shoe = group(
      g,
      cross ? 0.215 : -0.029,
      cross ? 0.103 : 0.032,
      cross ? 0.168 : -0.029,
    );
    shoe.rotation.set(cross ? 0.32 : 0, cross ? 0.39 : -0.09, cross ? 0.37 : 0);
    box(shoe, 0xe9dfcf, 0, 0, 0.039, 0.133, 0.053, 0.283, 0.026);
    ell(shoe, shirt, 0, 0.034, 0.042, 0.066, 0.052, 0.136);
    box(shoe, shirt, 0, 0.061, -0.014, 0.127, 0.099, 0.157, 0.039);
    for (let i = 0; i < 5; i++)
      rod(
        shoe,
        linen,
        V(-0.036, 0.106 - i * 0.006, 0.016 + i * 0.02),
        V(0.036, 0.106 - i * 0.006, 0.022 + i * 0.02),
        0.006,
      );
  }
}
function computer(g) {
  const metal = new T.MeshStandardMaterial({
    color: 0x988991,
    metalness: 0.62,
    roughness: 0.33,
  });
  const base = group(g, -0.305, 1.089, 0.293);
  base.rotation.y = 0.21;
  box(base, metal, 0, 0, 0, 0.444, 0.019, 0.283, 0.009);
  box(base, 0x554e58, 0, 0.01, -0.086, 0.154, 0.002, 0.079);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 14; j++)
      box(
        base,
        0x222431,
        (j - 6.5) * 0.029,
        0.012,
        0.001 + i * 0.026,
        0.026,
        0.004,
        0.023,
      );
  rod(base, metal, V(-0.197, 0.009, 0.13), V(0.197, 0.009, 0.13), 0.009);
  const lid = group(base, 0, 0.011, 0.128);
  lid.rotation.x = 0.209;
  box(lid, metal, 0, 0.136, 0, 0.444, 0.276, 0.014, 0.007);
  box(lid, 0x1d2839, 0, 0.136, -0.008, 0.426, 0.256, 0.003);
  const light = lit(0xffecd1);
  for (const s of [-1, 1])
    rod(lid, light, V(s * 0.035, 0.124, 0.008), V(0, 0.188, 0.008), 0.004);
  rod(lid, light, V(-0.02, 0.146, 0.008), V(0.029, 0.146, 0.008), 0.003);
  ring(lid, light, 0, 0.151, 0.009, 0.044, 0.0017).scale.y = 0.4;
  sign(lid, "A M A N V E R S E", 0, 0.098, 0.008, 0.136, 0.017);
  glow(lid, 0xffbb65, 0, 0.15, 0.028, 0.19, 0.15, 0.5);
}
export function monument(root) {
  const center = group(root),
    r = rand(76);
  center.name = "Maurya Aman Satyendra";
  const marble = new T.MeshStandardMaterial({
    roughness: 0.36,
    metalness: 0.26,
    map: canvas(1024, 256, (ctx, w, h) => {
      const im = ctx.createImageData(w, h);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const k = (x + y * w) * 4,
            u =
              x * 0.055 +
              y * 0.047 +
              Math.sin(y * 0.09 + x * 0.048) +
              0.38 * Math.cos(y * 0.18 - x * 0.107) +
              0.075 * r();
          const v = 17 + 16 * r() + 85 * Math.pow(Math.abs(Math.sin(u)), 102);
          im.data.set([v + 4, v * 0.79 + 4, v * 0.69 + 15, 255], k);
        }
      ctx.putImageData(im, 0, 0);
    }),
  });
  const gold = new T.MeshStandardMaterial({
    color: 0xffc26c,
    metalness: 0.58,
    roughness: 0.3,
  });
  for (const [y, w, h, m, t = w] of [
    [0.17, 4.4, 0.34, marble],
    [0.39, 4.26, 0.1, gold],
    [0.551, 4, 0.235, marble, 3.86],
    [0.714, 3.804, 0.086, lit(0xffdc94)],
    [0.81, 3.76, 0.12, gold],
    [1.467, 3.74, 1.22, marble, 3.24],
    [2.12, 3.32, 0.134, gold],
    [2.29, 3.32, 0.23, marble, 3.22],
  ])
    cyl(center, m, 0, y, 0, w, h, t, 96);
  for (let i = 0; i < 42; i++)
    glow(
      center,
      0xffa134,
      Math.sin((i * tau) / 42) * 3.89,
      0.705,
      Math.cos((i * tau) / 42) * 3.89,
      1.8,
      0.63,
      0.38,
    );
  const plaque = group(center, 0, 1.456, 3.52);
  plaque.rotation.x = -0.36;
  box(plaque, gold, 0, 0, 0, 5.02, 1.045, 0.128, 0.059);
  box(plaque, 0x59311f, 0, 0, 0.054, 4.96, 0.98, 0.064, 0.031);
  sign(
    plaque,
    "</>   Maurya Aman Satyendra   </>",
    0,
    0.151,
    0.093,
    4.81,
    0.463,
    "#ffe3a4",
  );
  sign(
    plaque,
    "DEVELOPER   |   BUILDER   |   LEARNER   |   CREATOR",
    0,
    -0.234,
    0.094,
    4.34,
    0.26,
    "#ffeac1",
  );
  const figure = group(center, 0, 2.404, 0);
  figure.scale.setScalar(3.07);
  const suit = group(figure);
  portrait(suit);
  bake(suit);
  computer(figure);
  contactShadow(figure, 0.84, 0.64, 0.9);
  return center;
}
