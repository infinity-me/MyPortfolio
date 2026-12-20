import * as T from "three";
import {
  V,
  group,
  box,
  cyl,
  ell,
  ring,
  glow,
  lit,
  sign,
  plane,
  place,
  pi,
  rand,
} from "./shapes";
import { certificates, categories } from "./portfolio";
import { bake } from "./landscape";
export const journey = [
  [
    "UIET · CSJMU",
    "Engineering in Kanpur",
    "I’m studying computer science at UIET, CSJMU. My expected graduation is in 2028. Building software for real users has become part of my education.",
  ],
  [
    "KnowledgeBlitz",
    "August 2025",
    "In four weeks of JavaScript training, I explored object-oriented programming and the foundations of web development.",
    5,
  ],
  [
    "SKP School Suite",
    "December 2025 – July 2026",
    "I built and deployed the school website as a full-stack intern. SKP now brings admissions, attendance, fees and academic results together.",
    3,
  ],
  [
    "Robo Rumble",
    "Design leadership",
    "I led design for two national Robo Rumble championships. At CSJMU, my team’s pitch also received third prize at Ideathon 2026.",
    0,
  ],
];
export function gallery() {
  const root = new T.Group(),
    shell = group(root),
    targets = [],
    blocks = [],
    r = rand(19);
  const dark = 0x17192c,
    stone = 0x393951,
    brass = 0xce924b,
    warm = lit(0xffcc84);
  const glass = new T.MeshPhongMaterial({
    color: 0x9de5ff,
    transparent: true,
    opacity: 0.095,
    depthWrite: false,
    shininess: 86,
  });
  const gold = new T.MeshStandardMaterial({
    color: 0xf6af51,
    metalness: 0.54,
    roughness: 0.31,
  });
  const marble = new T.MeshPhongMaterial({
    color: 0x242238,
    specular: 0x947b78,
    shininess: 43,
  });
  box(root, marble, 0, -0.08, 0, 20, 0.16, 29);
  box(shell, dark, 0, 8, 0, 20, 0.15, 29);
  box(shell, dark, 0, 4, -11.6, 20, 8, 0.4);
  const endWall = box(root, dark, 0, 4, 14.42, 20, 8, 0.14);
  root.add(new T.HemisphereLight(0xffeddd, 0xbac7ff, 1.54));
  place(root, new T.DirectionalLight(0xffdab0, 1.46), 0, 8, 5);
  for (let j = -5; j <= 6; j++)
    box(shell, 0x65536a, 0, 0.001, j * 2, 17, 0.003, 0.024);
  for (let s of [-1, 1]) {
    box(shell, stone, s * 8.66, 4, 0, 0.32, 8, 29);
    for (let j = 0; j < 4; j++) {
      let z = 8 - j * 5.86;
      box(shell, dark, 8.02 * s, 4, z, 1.12, 8, 0.72);
      box(shell, warm, 7.44 * s, 4, z, 0.04, 7.47, 0.054);
      box(shell, brass, 7.53 * s, 4, z + 0.278, 0.071, 8, 0.08);
      box(shell, stone, 4.2 * s, 7.73, z, 8.42, 0.5, 0.62);
      box(shell, warm, 4.2 * s, 7.46, z, 8.42, 0.04, 0.054);
    }
    for (let x of [1.57, 1.69, 6.3])
      box(shell, brass, x * s, 0.008, 0, 0.038, 0.014, 26);
    for (let j = 0; j < 6; j++)
      box(shell, brass, s * (4.94 + 0.57 * j), 3.5, -11.19, 0.23, 7, 0.18);
  }
  sign(root, "A M A N V E R S E", 0, 5.92, -11.28, 4.82, 0.41, "#ffbf80");
  sign(root, "Hall of Achievements", 0, 4.7, -11.28, 10.4, 1.33);
  ring(root, warm, 0, 2.15, -10.89, 1.62, 0.046);
  sign(root, "Λ M", 0, 2.21, -10.82, 2.62, 1.43, "#ffd688");
  for (let k = 0; k < 3; k++) {
    const z = 5.24 - k * 5.86;
    sign(
      root,
      categories[k].toUpperCase(),
      0,
      0.041,
      z,
      5.26,
      0.61,
      "#ffa765",
    ).rotation.x = -pi / 2;
    place(root, new T.PointLight(0xffc889, 14, 10), 0, 5.1, z);
    for (let s of [-1, 1]) {
      const n = [
          [0, 1],
          [2, 4],
          [3, 5],
        ][k][s > 0 ? 1 : 0],
        c = certificates[n];
      const stand = group(root, s * 7.86, 0, z);
      stand.rotation.y = (-s * pi) / 2;
      const structure = group(stand);
      box(structure, dark, 0, 3.1, 0, 5.03, 6.2, 0.35);
      box(structure, brass, 0, 3.33, 0.22, 4.39, 3.03, 0.145);
      box(structure, dark, 0, 3.33, 0.307, 4.26, 2.91, 0.04);
      const map = new T.TextureLoader().load(c.thumb);
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
      plane(stand, map, 0, 3.33, 0.349, 3.98, 2.67);
      sign(
        stand,
        [
          "IDEATHON 2026",
          "UDYAMITA PROTSAHAN",
          "EVOLOTHON 1.0",
          "SKP SAINIK PUBLIC SCHOOL",
          "IBM BOB HACKS",
          "KNOWLEDGEBLITZ",
        ][n],
        0,
        5.363,
        0.268,
        4.71,
        0.526,
      );
      box(structure, brass, 0, 1.27, 0.84, 4, 0.09, 1.14);
      box(structure, dark, 0, 0.628, 0.84, 3.82, 1.255, 1.04);
      box(stand, glass, 0, 1.714, 0.83, 3.93, 0.834, 1.11);
      for (let side of [-1, 1]) {
        box(structure, warm, 1.92 * side, 1.7, 1.379, 0.022, 0.83, 0.026);
        cyl(stand, gold, side * 1.48, 1.404, 0.967, 0.184, 0.14);
        cyl(stand, gold, side * 1.48, 1.548, 0.967, 0.037, 0.27);
        cyl(stand, gold, side * 1.48, 1.776, 0.967, 0.076, 0.232, 0.203);
        for (let u of [-1, 1])
          ring(
            stand,
            gold,
            side * 1.48 + u * 0.174,
            1.784,
            0.964,
            0.086,
            0.016,
          );
      }
      sign(
        stand,
        "INSPECT    /    0" + (n + 1),
        0,
        0.832,
        1.397,
        2.71,
        0.495,
        "#ffda99",
        "#19182d",
      );
      const beam = place(
        stand,
        new T.SpotLight(0xffc489, 34, 9, 0.55, 0.77),
        0,
        6.84,
        3.36,
      );
      beam.target = group(stand, 0, 2.11, 0.4);
      cyl(structure, brass, 0, 6.84, 3.36, 0.2, 0.39);
      glow(stand, 0xffcc88, 0, 6.62, 3.36, 1.51, 1.45, 0.54);
      bake(structure, false);
      targets.push({
        p: V(s * 7.33, 0, z),
        range: 4.49,
        label: "Inspect " + (n === 1 ? "Udyamita" : c.title),
        kind: "certificate",
        n,
        stop: V(s * 4.36, 0, z),
        yaw: (-s * pi) / 2,
      });
    }
  }
  for (let s of [-1, 1])
    for (let j = -11; j < 14; j++)
      blocks.push({ p: V(s * 7.6, 0, j), r: 1.27, h: 8 });
  for (let j = -7; j <= 7; j++)
    blocks.push({ p: V(j, 0, -11.55), r: 0.8, h: 8 });
  ring(root, warm, 0, 2.37, 12.47, 2.43, 0.061);
  sign(root, "RETURN TO PLAZA", 0, 2.4, 12.42, 4, 0.57).rotation.y = pi;
  targets.push({
    p: V(0, 0, 12.47),
    kind: "exit",
    range: 1.94,
    label: "Return to plaza",
  });
  for (let i = 0; i < 4; i++) {
    const x = (i % 2 ? 1 : -1) * (i < 2 ? 3.34 : 4.22),
      z = i < 2 ? -10.61 : 11.21,
      yaw = i < 2 ? 0 : pi;
    const g = group(root, x, 0, z);
    g.rotation.y = yaw;
    box(g, brass, 0, 1.54, 0, 2.65, 3.08, 0.19);
    box(g, dark, 0, 1.54, 0.082, 2.55, 2.99, 0.08);
    sign(g, "0" + (i + 1), 0, 2.31, 0.129, 1.24, 0.86, "#f5bf7b");
    sign(g, journey[i][0], 0, 1.49, 0.129, 2.38, 0.37);
    sign(g, journey[i][1], 0, 1.06, 0.129, 2.34, 0.23);
    sign(g, "MY JOURNEY", 0, 0.48, 0.129, 1.72, 0.157, "#edbd73");
    targets.push({
      kind: "timeline",
      n: 6 + i,
      p: V(x, 0, z),
      label: journey[i][0],
      stop: V(x, 0, z + Math.cos(yaw) * 1.63),
      yaw,
      range: 2.095,
    });
    blocks.push({ p: V(x, 0, z), r: 1.18, h: 3 });
  }
  const exitDoor = group(root, -2.19, 0, 12.08);
  exitDoor.rotation.y = pi;
  box(exitDoor, brass, 0, 1.31, 0, 1.46, 2.68, 0.16);
  box(exitDoor, 0x683f31, 0, 1.29, 0.086, 1.346, 2.57, 0.066);
  sign(exitDoor, "STUDIO", 0, 1.84, 0.13, 0.98, 0.29);
  ell(exitDoor, brass, 0.51, 1.17, 0.144, 0.07, 0.07, 0.07);
  targets.push({
    kind: "studioReturn",
    n: 10,
    label: "Return to studio",
    p: V(-2.19, 0, 12.08),
    range: 2.03,
    stop: V(-2.19, 0, 10.52),
    yaw: pi,
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 3900 }, (_, j) => (r() - 0.5) * [14, 6, 23][j % 3]),
      3,
    ),
  );
  const dust = place(
    root,
    new T.Points(
      geo,
      new T.PointsMaterial({
        color: 0xffdfa7,
        size: 0.019,
        transparent: true,
        opacity: 0.53,
      }),
    ),
    0,
    3.57,
    0,
  );
  bake(shell, false);
  return {
    root,
    targets,
    blocks,
    indoor: true,
    endWall,
    limit: 12.6,
    animate(t) {
      dust.position.y = 3.52 + Math.sin(t * 0.35) * 0.35;
    },
  };
}
