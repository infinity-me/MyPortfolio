import * as T from "three";
import { sunset } from "./sunset";
import {
  group,
  V,
  box,
  cyl,
  ell,
  rod,
  ring,
  sign,
  mesh,
  plane,
  glow,
  lit,
  rand,
  pi,
  tau,
  place,
  contactShadow,
} from "./shapes";
import { bake } from "./landscape";
import { certificates } from "./portfolio";
export function decorate(office, activate) {
  const { room, monitor, mug, lamp, shade, window, deskLight, foliage } =
    office;
  const loft = group(room),
    trim = group(loft),
    oak = 0x744534,
    slate = 0x25243a,
    brass = 0xd89355,
    cream = 0xf4d8ac,
    r = rand(88);
  const active = (o, f) => {
    o.userData.click = f;
    return o;
  };
  const loader = new T.TextureLoader();
  const tex = (url) => {
    const m = loader.load(url);
    m.colorSpace = T.SRGBColorSpace;
    m.anisotropy = 4;
    return m;
  };
  const back = group(trim, 0, 0, -4.05),
    side = group(trim, -4.2, 0, -0.81),
    right = group(trim, 4.2, 0, -0.81);
  side.rotation.y = pi / 2;
  right.rotation.y = -pi / 2;
  for (const [g, w] of [
    [back, 8.5],
    [side, 6.6],
    [right, 6.6],
  ]) {
    if (g === back) {
      box(g, 0x434058, 0.77, 1.7, -0.064, 6.95, 3.53, 0.127);
      box(g, 0x434058, -4.157, 1.7, -0.064, 0.179, 3.53, 0.127);
      box(g, 0x434058, -3.395, 3.035, -0.064, 1.39, 0.83, 0.127);
      box(g, oak, 0.77, 0.1, 0.013, 6.95, 0.18, 0.051);
    } else {
      box(g, 0x434058, 0, 1.7, -0.064, w, 3.53, 0.127);
      box(g, oak, 0, 0.1, 0.013, w, 0.18, 0.051);
    }
    box(g, slate, 0, 3.18, 0.036, w, 0.2, 0.106);
    box(g, lit(0xffac63), 0, 3.23, 0.104, w, 0.018, 0.022);
  }
  box(trim, 0x44435b, 0, 3.41, -0.8, 8.6, 0.16, 6.6);
  for (let i = 0; i < 33; i++) {
    const o = box(
      trim,
      [0x674039, 0x683f35, 0x784835][i % 3],
      0,
      0.002,
      2.34 - i * 0.2,
      8.41,
      0.007,
      0.197,
    );
  }
  for (let i = -3; i <= 3; i++)
    box(trim, oak, i * 1.06, 3.28, -0.8, 0.093, 0.1, 6.5);
  for (let i = 0; i < 8; i++) {
    let x = i % 2 ? 2.44 : -2.44,
      z = -3.23 + Math.floor(i / 2) * 1.63;
    cyl(trim, brass, x, 3.29, z, 0.117, 0.061);
    cyl(trim, lit(0xffebbc), x, 3.246, z, 0.095, 0.028);
  }
  const bounce = place(
    loft,
    new T.PointLight(0xffb577, 9, 8),
    0.4,
    2.78,
    -2.66,
  );
  const lounge = place(
    loft,
    new T.PointLight(0xffb372, 3.8, 5),
    -1.84,
    1.67,
    -3.2,
  );
  place(loft, new T.PointLight(0x9b86ff, 3.5, 6), -3.3, 1.96, 0.16);
  const sheen = new T.MeshStandardMaterial({
    color: 0x98513d,
    roughness: 0.3,
    metalness: 0.15,
  });
  box(loft, sheen, 0, 0.009, -0.68, 8.33, 0.006, 6.37).material.transparent =
    true;
  sheen.opacity = 0.18;
  contactShadow(office.seat, 1.52, 1.43, 0.71);
  contactShadow(office.visitor.root, 1.22, 1.24, 0.42);
  contactShadow(loft, 4.8, 1.92, 0.83).position.set(0.03, 0.037, -2.99);
  contactShadow(loft, 4.37, 1.9, 0.69).position.set(0, 0.021, 0.83);
  function plant(p, x, y, z, size) {
    const g = group(p, x, y, z);
    g.scale.setScalar(size);
    cyl(g, 0xc46d4a, 0, 0.155, 0, 0.14, 0.31, 0.19);
    cyl(g, 0x321e24, 0, 0.315, 0, 0.17, 0.014);
    for (let i = 0; i < 12; i++) {
      const stem = group(g, 0, 0.303, 0);
      stem.rotation.y = i * 2.4;
      const l = ell(
        stem,
        [0x337761, 0x2c5047, 0x94b16c][i % 3],
        0.12,
        0.19 + r() * 0.25,
        0,
        0.064,
        0.19 + r() * 0.18,
        0.034,
      );
      l.rotation.z = -0.2 - r() * 0.75;
    }
  }
  function frame(p, x, y, w, h, map) {
    box(p, 0x211b2b, x, y, 0.04, w + 0.135, h + 0.135, 0.071);
    box(p, brass, x, y, 0.077, w + 0.09, h + 0.09, 0.022);
    box(p, cream, x, y, 0.091, w + 0.062, h + 0.062, 0.018);
    return plane(p, map, x, y, 0.107, w, h);
  }
  // Rear lounge and the six original certificates
  const display = group(loft, 0.08, 0, -4.05);
  for (let i = 0; i < 6; i++) {
    const f = frame(
      display,
      ((i % 3) - 1) * 1.01,
      2.432 - Math.floor(i / 3) * 0.73,
      0.825,
      0.551,
      tex(certificates[i].thumb),
    );
    active(f, () => activate("certificate", i));
  }
  sign(
    display,
    "H A L L   O F   A C H I E V E M E N T S",
    0,
    2.987,
    0.08,
    3.4,
    0.172,
  );
  box(trim, 0x28364a, 0.03, 0.345, -3.34, 2.96, 0.54, 1.06, 0.13);
  for (let i = -1; i <= 1; i++) {
    box(trim, 0x364659, i * 0.862, 0.613, -3.27, 0.849, 0.21, 0.876, 0.088);
    box(
      trim,
      0x425171,
      i * 0.862,
      1,
      -3.716,
      0.86,
      0.807,
      0.31,
      0.124,
    ).rotation.x = -0.122;
  }
  for (let s of [-1, 1]) {
    box(trim, 0x37435a, s * 1.408, 0.658, -3.3, 0.288, 0.666, 1.067, 0.121);
    const pillow = box(
      loft,
      s > 0 ? 0xed7750 : 0xdea34a,
      s * 1.01,
      0.955,
      -3.383,
      0.513,
      0.529,
      0.183,
      0.084,
    );
    pillow.rotation.z = -s * 0.25;
    if (s > 0) pillow.name = "shortcut_rest";
    pillow.userData.hint = "Rest on the sofa";
    active(pillow, () => activate("rest", { pillow, s }));
  }
  box(trim, 0x663a49, 0, 0.021, -2.44, 3.46, 0.015, 1.94);
  for (let i = 0; i < 19; i++)
    box(trim, 0xb67154, (i - 9) * 0.179, 0.032, -2.44, 0.034, 0.006, 1.82);
  cyl(trim, slate, -1.873, 0.055, -3.54, 0.279, 0.11);
  cyl(trim, brass, -1.873, 0.94, -3.54, 0.029, 1.88);
  cyl(trim, lit(0xffc883), -1.873, 1.79, -3.54, 0.347, 0.426, 0.22);
  glow(loft, 0xff9d4e, -1.87, 1.72, -3.47, 1.61, 1.65, 0.38);
  plant(trim, -2.5, 0, -3.45, 1.69);
  const hinge = group(loft, -4.065, 0, -4.037),
    door = group(hinge, 0.67);
  door.name = "shortcut_gallery";
  door.userData.hint = "Walk to the gallery";
  box(door, slate, 0, 1.31, 0, 1.34, 2.62, 0.15);
  box(door, oak, 0, 1.27, 0.078, 1.14, 2.54, 0.05);
  for (let k = 0; k < 9; k++)
    box(door, 0x442a29, k * 0.12 - 0.48, 1.33, 0.111, 0.014, 2.36, 0.015);
  const handle = group(door, 0.429, 1.21, 0.17);
  box(handle, brass, -0.075, 0, 0, 0.19, 0.041, 0.053, 0.017);
  sign(door, "GALLERY  ↗", 0, 1.816, 0.118, 0.81, 0.21, "#ffe1a1", "#262337");
  active(door, () => activate("gallery"));
  const library = group(trim, 2.904, 0, -3.78);
  for (let x of [-1.015, 0, 1.015])
    box(library, oak, x, 1.423, 0, 0.08, 2.84, 0.49);
  for (let i = 0; i < 6; i++)
    box(library, oak, 0, 0.12 + i * 0.53, 0, 2.08, 0.048, 0.51);
  const skills = [
    [
      "TypeScript",
      "React, Next.js, accessible interfaces and full-stack applications.",
    ],
    ["Kotlin", "Android, Room, Jetpack Compose and home-screen widgets."],
    ["Python", "FastAPI, AI agents and vector search with Qdrant."],
    ["Design", "Figma, branding, illustration and product design."],
  ];
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 18; i++) {
      if (i > 8 && j % 2 === 0) continue;
      let h = 0.29 + r() * 0.186,
        x = -0.906 + i * 0.099 + (i > 8 ? 0.107 : 0);
      const book = box(
        loft,
        [0x456562, 0xc45746, 0x374165, 0xbd7734][(i + j) % 4],
        2.904 + x,
        0.146 + h * 0.5 + 0.53 * j,
        -3.74,
        0.091,
        h,
        0.32,
      );
      const skill = skills[(i + j) % 4];
      if (j === 2 && i >= 3) {
        const volume = i - 3;
        const title = [
          "The Story of Aman",
          "Engineering Journey",
          "Projects & Creations",
          "Technology",
          "Milestones",
          "Future Possibilities",
        ][volume];
        if (!volume) book.name = "shortcut_book";
        book.userData.hint = "Read · " + title;
        active(book, () => activate("book", { book, volume }));
        // Spine uses normalized coordinates on the scaled book.
        const spine = sign(book, title, 0, 0, 0.516, 0.924, 0.126, "#fff0c7");
        spine.rotation.z = pi / 2;
        spine.scale.set(1, 4, 1);
        continue;
      }
      active(book, () => activate("skill", skill));
      box(trim, brass, 2.904 + x, 0.18 + 0.53 * j, -3.575, 0.086, 0.021, 0.012);
      if (i % 4 === 0)
        sign(
          loft,
          skill[0],
          2.904 + x,
          0.301 + 0.53 * j,
          -3.576,
          0.245,
          0.055,
        ).rotation.z = pi / 2;
    }
  plant(trim, 3.55, 1.203, -3.723, 0.955);
  sign(
    loft,
    "UIET  ·  CSJMU",
    3.39,
    0.375,
    -3.568,
    0.75,
    0.22,
    "#ffc774",
    "#28253d",
  );
  const trophy = group(loft, 3.37, 2.26, -3.696);
  cyl(trophy, slate, 0, 0.05, 0, 0.159, 0.1);
  cyl(trophy, brass, 0, 0.164, 0, 0.032, 0.16);
  cyl(trophy, brass, 0, 0.324, 0, 0.075, 0.216, 0.19);
  for (let s of [-1, 1]) ring(trophy, brass, s * 0.177, 0.327, 0, 0.083, 0.018);
  trophy.userData.project = 5;
  const emblem = sign(loft, "QYRO", 3.37, 2.318, -3.522, 0.226, 0.071);
  emblem.userData.project = 5;
  const bench = group(loft, -4.14, 0, -0.46);
  bench.rotation.y = pi / 2;
  box(bench, oak, 0, 0.837, 0.338, 3.36, 0.093, 0.785);
  for (let x of [-1.45, 1.45])
    box(bench, slate, x, 0.42, 0.33, 0.224, 0.84, 0.7);
  box(bench, slate, 0, 1.976, 0.03, 3.05, 1.596, 0.102);
  box(bench, 0x995b46, 0, 1.976, 0.088, 2.952, 1.49, 0.033);
  for (let k = 0; k < 7; k++) {
    const note = group(
      bench,
      -1.12 + (k % 4) * 0.727,
      2.23 - Math.floor(k / 4) * 0.606,
      0.112,
    );
    note.rotation.z = (r() - 0.5) * 0.27;
    box(note, k % 2 ? 0xe69765 : cream, 0, 0, 0, 0.587, 0.441, 0.008);
    sign(
      note,
      [
        "SKP SCHOOL",
        "DERA",
        "SAFARNAMA",
        "BUSINNEX",
        "MYSPACE",
        "QYRO",
        "CORTEXHIRE",
      ][k],
      0,
      0,
      0.009,
      0.55,
      0.107,
      "#452e41",
    );
    note.userData.project = k;
    ell(note, 0xa13339, 0, 0.18, 0.016, 0.024, 0.024, 0.018);
  }
  for (let i = 0; i < 2; i++) {
    const notebook = group(bench);
    notebook.userData.project = i ? 1 : 4;
    box(
      notebook,
      i ? 0x346c65 : 0x433777,
      0.116,
      0.93 + i * 0.113,
      0.404,
      0.612,
      0.099,
      0.46,
      0.024,
    );
    sign(
      notebook,
      i ? "DERA / EXPENSES" : "MYSPACE / NOTES",
      0.116,
      0.93 + i * 0.113,
      0.639,
      0.542,
      0.076,
    );
  }
  const shop = group(bench);
  shop.userData.project = 3;
  box(shop, 0xb54837, -0.94, 1.068, 0.337, 0.648, 0.37, 0.387);
  for (let k = 0; k < 7; k++)
    box(
      shop,
      k % 2 ? cream : 0xe77944,
      -1.226 + 0.095 * k,
      1.305,
      0.413,
      0.095,
      0.081,
      0.531,
    ).rotation.x = 0.214;
  sign(shop, "BUSINNEX", -0.94, 1.105, 0.532, 0.572, 0.115);
  const chip = group(bench, 1.17, 0.945, 0.38);
  box(chip, 0x263550, 0, 0.142, 0, 0.635, 0.391, 0.491, 0.041);
  for (let i = 0; i < 6; i++)
    box(
      chip,
      lit(0x71cacf),
      i * 0.073 - 0.161,
      0.147,
      0.246,
      0.04,
      0.149,
      0.023,
    );
  sign(chip, "CortexHire", 0, 0.298, 0.254, 0.542, 0.091);
  chip.userData.project = 6;
  plant(trim, 3.5, 0, 0.711, 2.24);
  const wall = group(loft, 4.162, 0, -1.218);
  wall.rotation.y = -pi / 2;
  frame(wall, -1, 1.85, 0.82, 1.38, tex("/portrait.jpeg"));
  const view = group(wall);
  view.userData.project = 2;
  frame(view, 0.34, 1.91, 1.42, 0.745, window.children[0].material.map);
  sign(view, "SAFARNAMA   /   CITY LIGHTS", 0.34, 1.339, 0.104, 1.484, 0.117);
  const clock = group(wall, 1.83, 2.06, 0.085);
  cyl(clock, brass, 0, 0, 0, 0.429, 0.081).rotation.x = pi / 2;
  cyl(clock, slate, 0, 0, 0.043, 0.406, 0.019).rotation.x = pi / 2;
  for (let j = 0; j < 12; j++)
    box(
      clock,
      cream,
      Math.sin((j * pi) / 6) * 0.356,
      Math.cos((j * pi) / 6) * 0.356,
      0.064,
      0.019,
      0.065,
      0.009,
    ).rotation.z = (-j * pi) / 6;
  const hands = [0.204, 0.288, 0.364].map((l, i) => {
    let g = group(clock, 0, 0, 0.078 + 0.01 * i);
    box(
      g,
      i === 2 ? 0xed7244 : cream,
      0,
      l * 0.46,
      0,
      i === 2 ? 0.009 : 0.022,
      l,
      0.008,
    );
    return g;
  });
  const bag = group(wall, -1.42, 0, 0.471);
  bag.userData.project = 2;
  box(bag, 0x25314f, 0, 0.423, 0, 0.64, 0.826, 0.37, 0.142);
  box(bag, oak, 0, 0.276, 0.185, 0.49, 0.349, 0.173, 0.066);
  ring(bag, slate, 0, 0.797, 0, 0.125, 0.026);
  sign(bag, "AMANVERSE", 0, 0.33, 0.284, 0.397, 0.076);
  bake(trim);
  let day = false,
    on = true;
  const dusk = window.children[0].material.map;
  let morning;
  active(clock, () => {
    day = !day;
    room.children.find((c) => c.isHemisphereLight).intensity = day
      ? 2.71
      : 1.15;
    bounce.color.set(day ? 0xbcdfff : 0xffb577);
    window.children[0].material.map = day ? (morning ??= sunset(true)) : dusk;
    office.key.color.set(day ? 0xfff4dc : 0xff8552);
  });
  active(lamp, () => {
    on = !on;
    deskLight.intensity = on ? 1.68 : 0;
    shade.children[1].material = lit(on ? 0xffebaa : 0x56404c);
    shade.children[2].visible = on;
  });
  active(monitor, () => activate("projects"));
  active(mug, () => activate("sip"));
  active(window, () => activate("window"));
  let closed = false,
    curtainSlide = 0;
  const cooled = performance.now() / 1000;
  const curtains = [];
  for (let s of [-1, 1])
    for (let k = 0; k < 9; k++) {
      const o = box(
        loft,
        k % 2 ? 0x544260 : 0x392f4e,
        s * (2.45 + k * 0.091) - 0.28,
        1.671,
        1.985 + (k % 2) * 0.084,
        0.138,
        3.201,
        0.105,
        0.047,
      );
      active(o, () => {
        closed = !closed;
        activate("curtains");
      });
      curtains.push([o, o.position.x]);
    }
  const clouds = group(loft, -0.6, 2.35, 2.31);
  for (let j = 0; j < 7; j++) {
    const c = ell(
      clouds,
      0xffc2a1,
      r() * 4 - 2,
      r() * 0.37,
      0,
      0.31,
      0.023,
      0.015,
    );
    c.material = new T.MeshBasicMaterial({
      color: 0xffc5af,
      transparent: true,
      opacity: 0.19,
      depthWrite: false,
    });
  }
  const steam = Array.from({ length: 6 }, () =>
    glow(mug, 0xf9e5db, 0, 0.121, 0, 0.066, 0.115, 0.14),
  );
  const dustGeo = new T.BufferGeometry();
  dustGeo.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 960 }, (_, j) => (r() - 0.5) * [7.9, 3, 6][j % 3]),
      3,
    ),
  );
  const dust = place(
    loft,
    new T.Points(
      dustGeo,
      new T.PointsMaterial({
        color: 0xffddaf,
        size: 0.009,
        transparent: true,
        opacity: 0.55,
      }),
    ),
    0,
    1.64,
    -0.71,
  );
  const cursor = box(
    monitor,
    lit(0x5b4264),
    0.133,
    0.017,
    0.031,
    0.0017,
    0.033,
    0.001,
  );
  return {
    loft,
    door,
    hinge,
    handle,
    animate(t, film) {
      const d = new Date(),
        s = d.getSeconds() + d.getMilliseconds() / 1000,
        m = d.getMinutes() + s / 60;
      hands[0].rotation.z = (-tau * (d.getHours() + m / 60)) / 12;
      hands[1].rotation.z = (-tau * m) / 60;
      hands[2].rotation.z = (-tau * s) / 60;
      dust.position.y = 1.64 + 0.086 * Math.sin(t * 0.44);
      dust.rotation.y = t * 0.017;
      clouds.position.x = -0.6 + Math.sin(t * 0.083) * 0.39;
      curtainSlide += ((closed ? 1 : 0) - curtainSlide) * 0.12;
      curtains.forEach(
        ([o, x], i) =>
          (o.position.x =
            x -
            Math.sign(x) * curtainSlide * (2.45 - (i % 9) * 0.246) +
            0.039 * Math.sin(t * 1.11 + i * 0.13)),
      );
      foliage.forEach(
        ([o, a], i) => (o.rotation.z = a + 0.048 * Math.sin(i + t * 1.35)),
      );
      steam.forEach((o, i) => {
        const v = (t * 0.46 + i / 6) % 1;
        o.position.set(0.023 * Math.sin(v * 4 + t), 0.1 + v * 0.182, 0);
        o.material.opacity = 0.105 * (1 - v) * Math.exp(-(t - cooled) / 180);
      });
      cursor.visible = !film && Math.sin(t * 4) > 0;
    },
  };
}
