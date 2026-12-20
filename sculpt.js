import * as T from "three";
import { V, ell, group, curve, mesh, pi } from "./shapes";
import data from "./face.json";
export function sculpt(parent, skin, statue, portrait = false) {
  const face = group(parent, 0, 0.025, 0.108);
  face.rotation.z = 0.064;
  face.scale.setScalar(0.202);
  const pts = data.pos.map((v) => V(...v)),
    geo = new T.BufferGeometry().setFromPoints(pts);
  geo.setIndex(data.idx);
  geo.computeVertexNormals();
  if (geo.attributes.normal.getZ(1) < 0) {
    geo.setIndex([...data.idx].reverse());
    geo.computeVertexNormals();
  }
  const m = new T.MeshStandardMaterial({
    color: skin.color || skin,
    side: T.DoubleSide,
    metalness: statue ? 0.39 : 0,
    roughness: 0.53,
  });
  if (portrait) {
    const c = m.color.clone(),
      beard = new T.Color(0x241b22);
    const colors = [];
    for (const p of pts) {
      const u = Math.abs(p.x - p.y * 0.074);
      const jaw = T.MathUtils.smoothstep(
        -p.y + 0.38 * u + 0.39 * u * u,
        0.585,
        0.745,
      );
      const chin =
        (1 - T.MathUtils.smoothstep(u, 0.056, 0.12)) *
        T.MathUtils.smoothstep(-p.y, 0.565, 0.649);
      const side =
        T.MathUtils.smoothstep(u, 0.39, 0.52) *
        T.MathUtils.smoothstep(-p.y, 0.091, 0.352);
      const strength = Math.min(0.96, 0.83 * jaw + 0.37 * chin + 0.8 * side);
      const color = c.clone().lerp(beard, strength);
      colors.push(...color.toArray());
    }
    m.color.set(0xffffff);
    m.vertexColors = true;
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  }
  mesh(face, geo, m, 0, 0, 0);
  const hair = statue ? 0x613724 : 0x211b23,
    streak = statue ? 0x8e5433 : 0x332630;
  ell(parent, skin, 0, 0.01, -0.024, 0.097, 0.133, 0.086);
  function stroke(ids, c, r, z = 0.012) {
    curve(
      face,
      c,
      ids.map((i) => pts[i].clone().add(V(0, 0, z))),
      r,
    );
  }
  const eyes = [];
  for (const s of [-1, 1]) {
    ell(parent, skin, s * 0.1, -0.006, -0.009, 0.021, 0.041, 0.026);
    const eye = pts[s < 0 ? 468 : 473];
    ell(
      face,
      statue ? 0xd8a36a : 0xf2ded2,
      eye.x,
      eye.y,
      eye.z - 0.026,
      0.098,
      0.041,
      0.037,
    );
    eyes.push(
      face.children.at(-1),
      ell(face, hair, eye.x, eye.y, eye.z + 0.01, 0.038, 0.04, 0.011),
    );
  }
  stroke([70, 63, 105, 66, 107], hair, 0.027);
  stroke([300, 293, 334, 296, 336], hair, 0.027);
  const brows = face.children.slice(-2);
  stroke([33, 160, 159, 158, 133], hair, 0.01);
  stroke([362, 385, 386, 387, 263], hair, 0.01);
  if (portrait) {
    for (const s of [-1, 1]) {
      curve(
        face,
        hair,
        [
          V(-0.036 + s * 0.001, -0.446, 0.022),
          V(-0.036 + s * 0.076, -0.441, 0.013),
          V(-0.036 + s * 0.135, -0.451, -0.041),
          V(-0.036 + s * 0.183, -0.49, -0.112),
        ],
        0.02,
      );
      ell(
        face,
        0x44272a,
        -0.027 + s * 0.062,
        -0.339,
        0.032,
        0.033,
        0.013,
        0.014,
      );
    }
    stroke([61, 84, 17, 314, 291], 0x9c5349, 0.019, 0.022);
  } else
    stroke(
      [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291],
      hair,
      0.025,
      0.031,
    );
  stroke([61, 13, 291], statue ? 0x955d39 : 0x73392d, 0.012);
  const lips = face.children.at(-1).geometry.attributes.position,
    base = lips.array.slice();
  stroke(
    [127, 132, 172, 136, 150, 148, 152, 377, 379, 365, 397, 361, 356],
    hair,
    0.027,
  );
  ell(parent, hair, 0, 0.044, -0.054, 0.109, 0.113, 0.086);
  ell(parent, hair, 0, 0.113, 0.003, 0.119, 0.066, 0.121).rotation.z = 0.17;
  for (let k = 0; k < 19; k++) {
    const t = k / 18,
      x = t * 0.182 - 0.091;
    const y = 0.112 + 0.024 * Math.sin(pi * t);
    curve(
      parent,
      k % 3 ? hair : streak,
      [
        V(x * 0.81 - 0.016, y + 0.006, -0.059),
        V(x * 0.86 - 0.023, y + 0.026, 0.039),
        V(x * 0.95, y + 0.003, 0.097),
        V(x + 0.018, y - 0.03 - 0.019 * t, 0.096 - 0.032 * t * t),
      ],
      0.016,
    );
  }
  if (portrait) {
    for (let j = 0; j < 35; j++) {
      const t = j / 34,
        x = -0.08 + t * 0.16,
        arch = 0.021 * Math.sin(t * pi);
      curve(
        parent,
        j % 4 === 0 ? 0x493634 : 0x251c25,
        [
          V(x - 0.019, 0.119 + arch, -0.046),
          V(0.85 * x - 0.03, 0.154 + arch, 0.019),
          V(0.91 * x - 0.012, 0.132 + arch, 0.091),
          V(x + 0.013, 0.094 + arch - 0.013 * t, 0.112 - 0.029 * t * t),
          V(x + 0.025, 0.078 + arch - 0.013 * t, 0.096 - 0.029 * t * t),
        ],
        0.0035,
      );
    }
  }
  for (let s of [-1, 1])
    ell(parent, hair, 0.093 * s, 0.055, -0.006, 0.018, 0.06, 0.064);
  return (blink = 0, raise = 0, smile = 0) => {
    eyes.forEach((o) => (o.scale.y = 0.04 * (1 - 0.98 * blink)));
    brows.forEach((o, i) => (o.position.y = raise * (i ? 0.042 : 0.061)));
    for (let j = 0; j < lips.count; j++)
      lips.setY(j, base[3 * j + 1] + smile * Math.abs(base[3 * j]) * 0.28);
    lips.needsUpdate = true;
  };
}
