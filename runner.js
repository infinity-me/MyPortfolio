import * as T from "three";
import { V, box, group, ring, cyl, lit, glow, sign, rand, pi } from "./shapes";
import { actor } from "./actor";
import { profile, save, unlock } from "./records";
import { fx } from "./sound";
import { bake } from "./landscape";
let cache;
function track() {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(61, 1, 0.05, 155),
    r = rand(467);
  scene.background = new T.Color(0x524b8c);
  scene.fog = new T.FogExp2(0x585588, 0.036);
  scene.add(new T.HemisphereLight(0xffcede, 0x8f8bce, 1.83));
  const lamp = new T.DirectionalLight(0xffc6a6, 2.37);
  lamp.position.set(4, 8, 5);
  scene.add(lamp);
  const hero = actor(scene);
  hero.root.rotation.y = pi;
  const bridges = [],
    items = [];
  for (let j = 0; j < 9; j++) {
    const g = group(scene);
    box(g, j % 3 === 1 ? 0x37304d : 0x313147, 0, -0.52, 0, 7.31, 1, 12.03);
    for (const s of [-1, 1]) {
      box(g, lit(0xe59c71), s * 3.45, 0.12, 0, 0.13, 0.32, 12);
      for (let i = 0; i < 3; i++)
        box(g, lit(0x8cc4d0), s * 1.06, 0.023, -4 + 4 * i, 0.071, 0.035, 2);
      const h = 5 + r() * 17;
      if (j === 3 || j === 4 || j === 5) {
        // Open truss spans through the rooftop district.
        box(g, 0x34284a, s * 3.51, 0.77, 0, 0.105, 0.14, 12);
        for (let k = 0; k < 5; k++) {
          const z = k * 2.4 - 5;
          box(g, 0x684666, s * 3.51, 0.375, z, 0.13, 0.79, 0.13);
          box(
            g,
            0xaf737a,
            s * 3.51,
            0.41,
            z + 1.2,
            0.073,
            0.085,
            2.48,
          ).rotation.x = (k % 2 ? 0.28 : -0.28) * s;
        }
        if (j === 4) {
          box(g, 0x925269, s * 3.87, 3.3, 0, 0.57, 6.9, 0.62);
          box(g, lit(0xffb76e), s * 3.57, 3.64, 0, 0.11, 5.9, 0.183);
          box(g, 0x925269, s * 2.04, 6.78, 0, 4.12, 0.52, 0.53);
          box(
            g,
            0xf78f6b,
            s * 3.69,
            3.36,
            4.38,
            0.137,
            10.8,
            0.121,
          ).rotation.x = 0.964;
          box(
            g,
            0xf78f6b,
            s * 3.69,
            3.36,
            -4.38,
            0.137,
            10.8,
            0.121,
          ).rotation.x = -0.964;
        }
      } else {
        const x = 7.1 + r() * 4;
        box(g, 0x393450, s * x, h * 0.5 - 5, 0, 5.15, h, 8.9);
        box(g, 0x262540, s * x, h - 5, 0, 5.36, 0.297, 9.1);
        box(g, 0x443553, s * x, h - 4.61, -0.284, 2.44, 1.23, 3.63);
        cyl(g, 0x322941, s * x, h - 3, 0, 0.048, 4);
        box(g, lit(0xff796b), s * x, h - 1, 0, 0.18, 0.18, 0.18);
        for (let k = 0; k < h - 1; k += 1.46) {
          box(
            g,
            lit(j % 2 ? 0x7db4da : 0xffab6e),
            s * (x - 2.58),
            k - 4,
            0,
            0.026,
            0.42,
            7,
          );
          for (let col = -1; col <= 1; col++)
            if (r() > 0.25)
              box(
                g,
                lit(0xfcbb84),
                s * (x + col * 1.3),
                k - 4,
                4.46,
                0.79,
                0.62,
                0.07,
              );
        }
        if (j % 2 === 0) {
          box(g, 0x262540, s * (x - 2.6), 2.2, 0, 0.14, 1.42, 4.2);
          sign(
            g,
            ["QYRO", "DERA", "SKP", "CORTEX", "NOTES"][j / 2],
            s * (x - 2.69),
            2.2,
            0,
            3.6,
            0.875,
            "#ffbb87",
          ).rotation.y = (-s * pi) / 2;
        }
      }
      if (j < 3 || j > 5) {
        for (const edge of [3.99, 5.06])
          box(g, 0x807796, s * edge, -0.17, 0, 0.132, 0.088, 12);
        for (let k = 0; k < 10; k++)
          box(g, 0x47345a, s * 4.55, -0.284, k * 1.2 - 5.7, 1.62, 0.153, 0.182);
      }
    }
    bake(g);
    bridges.push(g);
  }
  const skyline = group(scene);
  for (let i = 0; i < 51; i++) {
    const x = (i % 2 ? -1 : 1) * (15 + r() * 57),
      z = 5 - r() * 96,
      h = r() * 29;
    box(skyline, 0x493769, x, h * 0.5 - 9, z, 4 + r() * 5, h, 5);
    box(skyline, lit(0xff9977), x, h - 9, z, 4.33, 0.17, 5.05);
  }
  bake(skyline);
  const sun = glow(scene, 0xffba7d, -22, 14, -92, 57, 57, 0.93);
  const halo = glow(scene, 0xff927c, -22, 14, -92, 125, 55, 0.43);
  for (let i = 0; i < 28; i++) {
    const g = group(scene),
      kind = ["orb", "block", "arch", "code", "orb", "box", "power"][i % 7];
    if (kind === "orb" || kind === "code" || kind === "power") {
      ring(
        g,
        lit(kind === "power" ? 0x63ffcb : 0xffc954),
        0,
        1,
        0,
        0.352,
        0.064,
      );
      sign(
        g,
        kind === "orb" ? "✦" : kind === "code" ? "</>" : "2×",
        0,
        1,
        0,
        0.58,
        0.5,
      );
      glow(g, 0xffb752, 0, 1, 0, 1.65);
    } else if (kind === "arch") {
      box(g, 0xcc5148, 0, 1.81, 0, 1.93, 1.55, 0.91);
      sign(g, "↓ SLIDE", 0, 1.71, 0.47, 1.62, 0.52);
    } else {
      box(g, 0xd86845, 0, 0.548, 0, 1.81, 1.097, 1.25, 0.105);
      sign(g, i % 2 ? "QYRO" : "DERA", 0, 0.55, 0.645, 1.61, 0.5);
    }
    items.push({ g, kind });
  }
  return { scene, cam, hero, items, bridges, sun, halo };
}
export function runner(renderer, status, screen, paused) {
  const { scene, cam, hero, items, bridges, sun, halo } = (cache ??= track());
  let lane, jump, slide, distance, speed, score, alive, power, start;
  const put = (o, z) => {
    o.g.visible = true;
    o.g.position.set((Math.floor(Math.random() * 3) - 1) * 2.13, 0, z);
  };
  function reset() {
    lane = jump = slide = distance = score = power = 0;
    hero.root.position.set(0, 0, 0);
    alive = true;
    speed = 11;
    items.forEach((o, i) => put(o, -17 - i * 6.6));
  }
  reset();
  function input(k) {
    if (!alive || paused()) return;
    if (k === "ArrowLeft") lane = Math.max(-1, lane - 1);
    if (k === "ArrowRight") lane = Math.min(1, lane + 1);
    if ((k === "ArrowUp" || k === "Space") && !jump) {
      jump = 0.84;
      slide = 0;
    }
    if (k === "ArrowDown") {
      slide = 0.72;
      jump = 0;
    }
  }
  function key(e) {
    if (e.code.startsWith("Arrow") || e.code === "Space") {
      e.preventDefault();
      input(e.code);
    }
  }
  addEventListener("keydown", key);
  screen.onpointerdown = (e) => (start = [e.clientX, e.clientY]);
  screen.onpointercancel = () => (start = null);
  screen.onpointerup = (e) => {
    if (!start) return;
    let x = e.clientX - start[0],
      y = e.clientY - start[1];
    start = null;
    if (Math.hypot(x, y) > 26)
      input(
        Math.abs(x) > Math.abs(y)
          ? x < 0
            ? "ArrowLeft"
            : "ArrowRight"
          : y < 0
            ? "ArrowUp"
            : "ArrowDown",
      );
  };
  return {
    reset,
    dispose() {
      removeEventListener("keydown", key);
      screen.onpointerup = screen.onpointerdown = screen.onpointercancel = null;
      save();
    },
    tick(dt, t) {
      if (!alive) return;
      speed = Math.min(28, speed + dt * 0.39);
      distance += speed * dt;
      power = Math.max(0, power - dt);
      score += dt * speed * (power ? 2 : 1);
      const lastX = hero.root.position.x,
        lastY = hero.root.position.y;
      jump = Math.max(0, jump - dt);
      slide = Math.max(0, slide - dt);
      hero.root.position.x = T.MathUtils.damp(
        hero.root.position.x,
        lane * 2.13,
        19,
        dt,
      );
      hero.root.position.y = Math.sin((jump / 0.84) * pi) * 1.94;
      hero.update(dt, t, 5.34, jump > 0);
      if (slide) {
        const q = hero.pose(),
          base = q[0].y;
        for (const [i, v] of q.entries()) {
          const y = v.y - base;
          if (i < 5 || (i > 8 && i < 13) || i > 16) {
            v.y = 0.345 + y * 0.44;
            v.z += y * 0.82;
          } else {
            v.y *= 0.38;
            v.z += 0.66 * (1 - v.y);
          }
        }
        hero.render(q, false, t);
      }
      bridges.forEach(
        (g, i) =>
          (g.position.z = 12 - ((i * 12 + 108 - (distance % 108)) % 108)),
      );
      for (const o of items) {
        const { g, kind } = o;
        const lastZ = g.position.z;
        g.position.z += dt * speed;
        if (g.position.z > 9) {
          put(o, g.position.z - items.length * 6.6);
          continue;
        }
        if (!g.visible || lastZ > 0.85 || g.position.z < -0.85) continue;
        // Test at closest approach, even if an entire obstacle crossed the player in one frame.
        const u = T.MathUtils.clamp(-lastZ / Math.max(1e-6, dt * speed), 0, 1);
        const x = T.MathUtils.lerp(lastX, hero.root.position.x, u);
        const y = T.MathUtils.lerp(lastY, hero.root.position.y, u);
        if (Math.abs(g.position.x - x) > 0.87) continue;
        if (["orb", "power", "code"].includes(kind)) {
          if (y > 1.43) continue;
          score += power ? 56 : 28;
          fx("ping");
          g.visible = false;
          if (kind === "power") power = 7;
        } else if (kind === "arch" ? !slide : y < 1.06) {
          alive = false;
          fx("tap");
        }
      }
      const best = (profile.games.dash = Math.max(
        profile.games.dash || 0,
        Math.floor(score),
      ));
      if (score >= 1000) unlock("dash");
      if (!alive) save();
      status(
        (alive ? "← → lanes · ↑ jump · ↓ slide" : "Run over") +
          " · " +
          Math.floor(score) +
          (power ? " ×2" : "") +
          " · Best " +
          best,
      );
      scene.background.setHSL(
        0.63 + 0.057 * Math.cos(t * 0.29),
        0.41,
        0.36 + 0.14 * Math.cos(t * 0.17),
      );
      sun.position.y = 10 + 8 * Math.sin(t * 0.17);
      halo.position.copy(sun.position);
      scene.fog.density = 0.023 + 0.005 * Math.sin(t * 0.15);
      scene.fog.color.copy(scene.background);
    },
    render() {
      cam.aspect = innerWidth / innerHeight;
      cam.position.set(0, 3.65, cam.aspect < 0.8 ? 8.6 : 5.6);
      cam.lookAt(0, 1, -6.28);
      cam.updateProjectionMatrix();
      renderer.render(scene, cam);
    },
  };
}
