import * as T from "three";
import {
  V,
  pi,
  tau,
  group,
  box,
  cyl,
  ell,
  rod,
  ring,
  glow,
  lit,
  canvas,
  plane,
  curve,
  sign,
  place,
  rand,
  ease,
} from "./shapes";
import { sunset } from "./sunset";
import { actor } from "./actor";
export function studio(scene) {
  const room = group(scene),
    visitor = actor(room),
    r = rand(11);
  const ink = 0x151624,
    rim = 0x303149,
    oak = 0x945039,
    amber = lit(0xffb268);
  room.add(new T.HemisphereLight(0xffdbfa, 0x635191, 1.15));
  const point = (x, y, z, color, p, d) =>
    place(room, new T.PointLight(color, p, d, 2), x, y, z);
  const key = point(0.48, 2.45, 1.86, 0xff8552, 7, 6);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(innerWidth < 680 ? 512 : 1024);
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.007;
  point(0.12, 1.25, 0.79, 0x94bcff, 0.48, 1.7);
  point(-1, 1.9, -0.53, 0x796fff, 2.65, 4);
  const deskLight = point(1.35, 1.46, 0.51, 0xff8740, 1.68, 2.9);
  const foliage = [];
  box(room, 0x211c34, 0, -0.04, 0, 12, 0.08, 9);
  box(room, 0x252338, 0, 1.55, 2.48, 12, 5, 0.1);
  const window = group(room, -0.35, 1.76, 2.35);
  window.rotation.y = pi;
  plane(window, sunset(), 0, 0, 0, 5.8, 2.9);
  for (const x of [-2.93, -1.6, -0.36, 1.48, 2.93])
    box(window, ink, x, 0, 0.07, 0.07, 3, 0.13);
  for (const y of [-1.46, -0.95, 1.46])
    box(window, ink, 0, y, 0.068, 5.9, 0.067, 0.15);
  for (let i = 0; i < 11; i++)
    box(
      window,
      0x31253a,
      0,
      1.45 - i * 0.083,
      0.13,
      5.9,
      0.04,
      0.13,
    ).rotation.x = 0.34;
  for (let i = -1; i <= 1; i += 2)
    box(window, ink, i * 2.825, 0, 0.22, 0.022, 3, 0.02);
  // Oak desk and rolling chair
  box(room, oak, 0.05, 0.718, 0.795, 3.72, 0.072, 0.92, 0.023);
  for (let i = 0; i < 28; i++)
    box(
      room,
      0x854735,
      r() - 0.5,
      0.7548,
      0.35 + r() * 0.87,
      1 + r(),
      0.0006,
      0.001 + r() * 0.002,
    );
  for (const x of [-1.55, 1.55])
    box(room, ink, x, 0.345, 0.81, 0.09, 0.7, 0.77);
  const seat = group(room),
    chairStart = room.children.length;
  cyl(room, ink, 0, 0.258, 0, 0.043, 0.39);
  for (let j = 0; j < 5; j++) {
    let a = (tau * j) / 5;
    rod(
      room,
      ink,
      V(0, 0.12, 0),
      V(0.34 * Math.sin(a), 0.05, 0.34 * Math.cos(a)),
      0.025,
    );
  }
  box(room, 0x282538, 0, 0.439, 0, 0.55, 0.105, 0.51, 0.052);
  const chair = group(room, 0, 0.825, -0.259);
  chair.rotation.x = -0.123;
  box(chair, ink, 0, 0, 0, 0.51, 0.71, 0.108, 0.054);
  box(chair, 0x35364e, 0, 0.036, 0.023, 0.48, 0.68, 0.1, 0.047);
  box(chair, 0x272033, 0, 0.03, -0.06, 0.083, 0.7, 0.044, 0.02);
  for (const x of [-0.203, 0.203])
    box(chair, 0xb85b42, x, 0.03, -0.053, 0.006, 0.552, 0.01);
  for (let x of [-0.29, 0.29]) {
    box(room, ink, x, 0.56, 0, 0.03, 0.225, 0.05);
    box(room, rim, x, 0.678, 0.025, 0.077, 0.039, 0.29, 0.018);
  }
  room.children.slice(chairStart).forEach((o) => seat.add(o));
  const monitor = group(room, 0.035, 1.161, 1.053);
  monitor.rotation.y = pi - 0.17;
  box(monitor, ink, 0, -0.245, -0.04, 0.069, 0.32, 0.055);
  box(monitor, ink, 0, -0.396, 0, 0.4, 0.021, 0.205, 0.01);
  box(monitor, ink, 0, 0, 0, 1.062, 0.619, 0.055, 0.026);
  box(monitor, rim, 0, -0.287, 0.024, 1.038, 0.027, 0.014);
  ell(monitor, amber, 0.47, -0.288, 0.034, 0.004, 0.004, 0.003);
  const screen = canvas(1536, 840, () => {});
  plane(monitor, screen, 0, 0.01, 0.0295, 1.023, 0.56);
  glow(monitor, 0x698efe, 0, 0, 0.036, 1.5, 0.87, 0.17);
  let previous = "";
  function display(n, loading) {
    const id = n + "-" + Math.floor(loading * 100);
    if (previous === id) return;
    previous = id;
    const c = screen.image.getContext("2d");
    let g = c.createLinearGradient(0, 0, 1536, 840);
    g.addColorStop(0, "#161d3d");
    g.addColorStop(0.65, "#393455");
    g.addColorStop(1, "#744363");
    c.fillStyle = g;
    c.fillRect(0, 0, 1536, 840);
    for (let i = 0; i < 18; i++) {
      c.beginPath();
      c.moveTo(0, 550 + i * 17);
      c.bezierCurveTo(
        640,
        680 + i * 21,
        1110,
        960 - i * 14,
        1540,
        403 - i * 14,
      );
      c.strokeStyle = "#ffc5962b";
      c.lineWidth = 2;
      c.stroke();
    }
    c.fillStyle = "#ff9a62";
    c.font = "bold 95px Arial";
    c.textAlign = "center";
    c.fillText("Λ M", 768, 318);
    c.fillStyle = "#eeeeff";
    c.beginPath();
    c.roundRect(224, 394, 1088, 126, 66);
    c.fill();
    c.fillStyle = "#362941";
    c.font = "52px Arial";
    c.textAlign = "left";
    c.fillText(
      "Maurya Aman Satyendra".slice(0, n) + (n < 21 ? "|" : ""),
      361,
      475,
    );
    c.strokeStyle = "#423857";
    c.lineWidth = 6;
    c.beginPath();
    c.arc(295, 448, 21, 0, tau);
    c.moveTo(310, 463);
    c.lineTo(329, 482);
    c.stroke();
    c.fillStyle = "#ff8555";
    c.beginPath();
    c.arc(1246, 457, 53, 0, tau);
    c.fill();
    c.fillStyle = "#261928";
    c.fillText("→", 1220, 473);
    if (loading) {
      c.fillStyle = "#ffa466";
      c.fillRect(240, 587, 1056 * loading, 9);
    }
    screen.needsUpdate = true;
  }
  display(21, 0);
  // Mechanical keys, separate key travel and printed legends
  const kb = group(room, 0, 0.755, 0.55);
  box(kb, ink, 0, 0.009, 0, 0.554, 0.023, 0.207, 0.011);
  let enter;
  for (let row = 0; row < 5; row++)
    for (let j = 0; j < 14; j++) {
      let x = (6.5 - j) * 0.038,
        z = (2 - row) * 0.038;
      if ((row === 2 && j >= 12) || (row === 4 && j >= 4 && j <= 9)) continue;
      box(
        kb,
        j === 0 || j === 13 ? rim : 0x434962,
        x,
        0.03,
        z,
        0.034,
        0.022,
        0.034,
        0.004,
      );
      const s = sign(
        kb,
        [
          "~1234567890-=←",
          " QWERTYUIOP[]",
          " ASDFGHJKL;",
          " ZXCVBNM,./",
          "              ",
        ][row][j] || "",
        x,
        0.0415,
        z,
        0.021,
        0.016,
      );
      s.rotation.order = "YXZ";
      s.rotation.set(-pi / 2, pi, 0);
    }
  box(kb, rim, 0, 0.03, -0.076, 0.219, 0.022, 0.034, 0.004);
  enter = group(kb, -0.228, 0.03, 0);
  box(enter, 0xff6738, 0, 0, 0, 0.071, 0.023, 0.035, 0.005);
  const legend = sign(enter, "ENTER", 0, 0.012, 0, 0.061, 0.019);
  legend.rotation.order = "YXZ";
  legend.rotation.set(-pi / 2, pi, 0);
  ell(room, ink, -0.389, 0.774, 0.526, 0.047, 0.03, 0.077);
  // Lamp, coffee, books, near-field monitors and foliage
  const lamp = group(room, 1.11, 0.755, 0.95);
  cyl(lamp, ink, 0, 0.017, 0, 0.132, 0.034);
  rod(lamp, rim, V(), V(0.137, 0.352, 0.013), 0.018);
  rod(lamp, rim, V(0.137, 0.352, 0.013), V(-0.155, 0.628, 0.035), 0.018);
  ell(lamp, 0xaf7043, 0.137, 0.352, 0.013, 0.036, 0.036, 0.036);
  const shade = group(lamp, -0.15, 0.59, 0);
  shade.rotation.z = -0.52;
  cyl(shade, ink, 0, 0, 0, 0.142, 0.153, 0.056);
  cyl(shade, lit(0xffebaa), 0, -0.077, 0, 0.138, 0.006);
  glow(shade, 0xff8c3f, 0, -0.094, 0, 0.62, 0.62, 0.65);
  for (const x of [-0.668, 0.709]) {
    box(room, ink, x, 0.909, 1.058, 0.193, 0.31, 0.173, 0.018);
    for (const [y, rad] of [
      [0.893, 0.063],
      [1.003, 0.026],
    ]) {
      cyl(room, 0x424054, x, y, 0.966, rad, 0.022).rotation.x = pi / 2;
      ell(room, ink, x, y, 0.949, rad * 0.61, rad * 0.61, 0.016);
    }
  }
  for (let i = 0; i < 4; i++) {
    let book = group(room, 1.48, 0.781 + i * 0.055, 0.63);
    book.userData.project = [0, 4, 1, 0][i];
    book.rotation.y = r() * 0.4;
    box(
      book,
      [0xbc4f36, 0x243047, 0xf2a54e, 0x3d645a][i],
      0,
      0,
      0,
      0.41,
      0.054,
      0.268,
      0.005,
    );
    box(book, 0xe0bea0, 0, 0, -0.005, 0.405, 0.039, 0.268);
  }
  for (const [x, y, z, s] of [
    [0.773, 0.756, 0.682, 0.56],
    [-1.07, 0.755, 0.946, 1.18],
    [1.55, 1.008, 0.69, 1.1],
    [-2.31, 0, 1.81, 3],
  ]) {
    const pot = group(room, x, y, z);
    if (x === 0.773) pot.userData.plant = true;
    pot.scale.setScalar(s);
    cyl(pot, 0xb05c44, 0, 0.092, 0, 0.093, 0.184, 0.124);
    cyl(pot, 0x522e35, 0, 0.185, 0, 0.117, 0.01);
    for (let i = 0; i < 19; i++) {
      let leaf = group(pot, 0, 0.181, 0);
      leaf.rotation.y = i * 2.4;
      const blade = ell(
        leaf,
        i % 2 ? 0x417c63 : 0x165656,
        0.073,
        0.116 + r() * 0.11,
        0,
        0.042,
        0.128 + r() * 0.118,
        0.018,
      );
      blade.rotation.z = -0.23 - r() * 0.8;
      foliage.push([blade, blade.rotation.z]);
    }
  }
  const mug = group(room, 0.568, 0.83, 0.528);
  cyl(mug, 0xc56f45, 0, 0, 0, 0.062, 0.151, 0.074);
  cyl(mug, ink, 0, 0.077, 0, 0.067, 0.002);
  ring(mug, 0xc56f45, 0.074, 0.006, 0, 0.044, 0.012);
  curve(
    room,
    ink,
    [
      V(-0.7, 1, 0.96),
      V(-0.87, 0.8, 0.82),
      V(-0.73, 0.77, 0.765),
      V(-0.66, 0.766, 0.75),
    ],
    0.006,
  );
  const shelf = group(room, 2.42, 1.63, 1.44);
  for (let i = 0; i < 3; i++) {
    box(shelf, oak, 0, i * 0.47, 0, 1.43, 0.046, 0.34);
    for (let j = 0; j < 13; j++) {
      let h = 0.15 + r() * 0.23;
      box(
        shelf,
        [0x37365e, 0x672f3e, 0x3c5852, 0xd58f63][j % 4],
        j * 0.071 - 0.36,
        h / 2 + 0.02 + i * 0.47,
        0,
        0.065,
        h,
        0.25,
      ).userData.project = (i * 13 + j) % 7;
    }
  }
  for (let i = 0; i < 27; i++) {
    let x = i * 0.19 - 2.87,
      y = 2.34 - 0.39 * Math.abs(Math.cos(x * 2.4));
    ell(room, amber, x, y, 2.08, 0.019, 0.019, 0.019);
    glow(room, 0xff8a3d, x, y, 2.06, 0.23, 0.23, 0.8);
    if (i)
      rod(
        room,
        ink,
        V(x - 0.19, 2.34 - 0.39 * Math.abs(Math.cos((x - 0.19) * 2.4)), 2.08),
        V(x, y, 2.08),
        0.004,
      );
  }
  return {
    room,
    seat,
    window,
    monitor,
    mug,
    lamp,
    deskLight,
    key,
    shade,
    foliage,
    visitor,
    draw(t, sec, cam, mobile, mouse) {
      const focus = ease(sec / 1.35),
        reach = ease((sec - 2.65) / 0.47),
        press = ease((sec - 3.34) / 0.15) * (1 - ease((sec - 3.55) / 0.15)),
        load = ease((sec - 3.52) / 1.35);
      const n =
        sec < 0 ? 21 : Math.min(21, Math.floor(Math.max(0, sec - 0.62) * 10.4));
      display(n, load);
      if (sec >= 0) visitor.seated(t, reach, press, sec > 0.5 && sec < 2.68);
      enter.position.y = 0.03 - press * 0.009;
      const pos = mobile ? V(1.97, 1.58, -2.4) : V(1.63, 1.534, -1.35);
      const target = mobile ? V(0.22, 0.81, 0.55) : V(0.74, 1.12, 0.49);
      pos.x += 0.07 * mouse.x + 0.023 * Math.sin(t * 0.48);
      pos.y += mouse.y * 0.055;
      pos.lerp(V(0.319, 1.36, mobile ? -0.78 : -0.105), focus);
      target.lerp(V(0.035, 1.161, 1.053), focus);
      if (sec >= 2.72 && sec < 3.77) {
        pos.copy(V(-0.337, 1.029, 0.509));
        target.copy(V(-0.221, 0.794, 0.552));
      } else if (sec >= 3.77) {
        pos.lerp(V(0.069, 1.164, 0.927), ease((sec - 3.77) / 1.11));
      }
      cam.fov = mobile ? 51 : 44;
      cam.updateProjectionMatrix();
      cam.position.copy(pos);
      cam.lookAt(target);
      return { n, press, load };
    },
  };
}
