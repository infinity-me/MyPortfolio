
import * as T from "three";
import {
  group,
  V,
  pi,
  ell,
  cyl,
  ring,
  rod,
  lit,
  glow,
  sign,
  ease,
  rand,
  canvas,
} from "./shapes";
import {
  medals,
  profile,
  earned,
  seal,
  resetProgress,
  on,
  emit,
  rewardColors,
} from "./records";
import { fx } from "./sound";
import { display } from "./portfolio";
const $ = (id) => document.getElementById(id);
export const count = () => Object.keys(profile.achievements).length;
export function collection(filter = "All") {
  display(
    "quick",
    "Explorer's Collection",
    `<p>${count()} of 20 discoveries · ${count() * 5}% complete</p><progress max="20" value="${count()}"></progress>
 <div class="tools" id="filters">${["All", "Unlocked", "Games", "Companion", "Exploration", "Secret Discovery"].map((t) => '<button aria-pressed="' + (filter === t) + '">' + t + "</button>").join("")}</div>
 ${medals
   .filter(
     (m) =>
       filter === "All" ||
       filter === m.category ||
       (filter === "Unlocked" && earned(m.id)),
   )
   .map((m) => {
     const found = earned(m.id);
     return (
       '<article class="award ' +
       (found ? "" : "locked") +
       '">' +
       seal(m) +
       "<div><small>" +
       (found ? m.rarity + " · " + m.category : "Secret Achievement") +
       "</small><b>" +
       (found ? m.title : "???") +
       "</b><span>" +
       (found
         ? m.description
         : m.id === "beyond_the_horizon"
           ? "Sometimes you have to step back to see the bigger picture."
           : m.id === "master"
             ? "Collect the other nineteen emblems."
             : m.id === "animal"
               ? "Meet five different animals."
               : m.description) +
       "</span>" +
       (found
         ? "<time>" +
           new Date(profile.achievements[m.id]).toLocaleString() +
           "</time>"
         : m.count
           ? "<time>" +
             (profile.logs[m.id]?.length || 0) +
             " / " +
             m.count +
             "</time>"
           : "") +
       (found && m.i === 16
         ? '<button id="again">Replay Beyond AMANVERSE ↗</button>'
         : "") +
       "</div></article>"
     );
   })
   .join("")}
 ${earned("master") ? '<input id="visitor" placeholder="Optional name for postcard" maxlength="34"><button id="postcard">Download postcard</button><button id="masterReplay">Replay Master of AMANVERSE</button>' : ""}
 <div class="tools"><button id="clearProgress">Reset progress</button><button id="closeCollection">Back to portfolio</button></div>`,
  );
  $("filters")
    .querySelectorAll("button")
    .forEach((b) => (b.onclick = () => collection(b.textContent)));
  $("closeCollection").onclick = () => emit("journal");
  if ($("again"))
    $("again").onclick = () => {
      $("sheet").close();
      emit("replay");
    };
  $("clearProgress").onclick = () => {
    display(
      "quick",
      "Reset this explorer?",
      "<p>Remove achievements, games, discoveries and A.M.I. preferences saved on this browser?</p><div class='tools'><button id='noReset'>Cancel</button><button id='yesReset'>Reset explorer</button></div>",
    );
    $("yesReset").onclick = () => {
      resetProgress();
      collection();
    };
    $("noReset").onclick = () => collection();
  };
  if ($("postcard")) {
    $("masterReplay").onclick = () => {
      $("sheet").close();
      emit("master");
    };
    $("postcard").onclick = () => {
      const c = document.createElement("canvas");
      c.width = 1500;
      c.height = 940;
      const g = c.getContext("2d"),
        r = rand(90);
      let bg = g.createRadialGradient(1100, 720, 8, 800, 390, 945);
      bg.addColorStop(0, "#404479");
      bg.addColorStop(1, "#070d21");
      g.fillStyle = bg;
      g.fillRect(0, 0, 1500, 940);
      for (let i = 0; i < 1450; i++) {
        g.fillStyle = i % 4 ? "#facb8b" : "white";
        g.fillRect(r() * 1500, r() * 940, r() * 3, 2);
      }
      g.strokeStyle = "#ffd898";
      g.lineWidth = 3;
      g.strokeRect(53, 53, 1394, 834);
      g.textAlign = "center";
      g.fillStyle = "#ffd898";
      [
        "✦",
        "MASTER OF AMANVERSE",
        $("visitor").value,
        "An explorer driven by curiosity.",
        "Thank you for becoming part of my universe.",
        "— Maurya Aman Satyendra",
      ].forEach((v, i) => {
        g.font = i < 2 ? "60px Georgia" : "italic 39px Georgia";
        g.fillText(v, 750, 195 + i * 110, 1270);
      });
      const a = document.createElement("a");
      a.href = c.toDataURL();
      a.download = "AMANVERSE-postcard.png";
      a.click();
    };
  }
}
function emblem(parent) {
  const g = group(parent);
  const metal = new T.MeshStandardMaterial({
    color: 0xffc668,
    roughness: 0.29,
    metalness: 0.45,
    emissive: 0x562900,
    emissiveIntensity: 0.55,
  });
  const brush = rand(721);
  const finish = canvas(128, 128, (ctx, w, h) => {
    for (let y = 0; y < h; y++) {
      const a = 155 + Math.floor(brush() * 75);
      ctx.fillStyle = "rgb(" + a + "," + a + "," + a + ")";
      ctx.fillRect(0, y, w, 1);
    }
  });
  finish.colorSpace = T.NoColorSpace;
  metal.roughnessMap = finish;
  const disk = cyl(g, 0x254077, 0, 0, 0, 0.9, 0.151, 0.9, 64);
  disk.rotation.x = pi / 2;
  for (let r of [0.79, 0.92])
    ring(g, metal, 0, 0, 0.091, r, r > 0.8 ? 0.055 : 0.016);
  ell(g, 0x4267a5, 0, -0.176, 0.14, 0.45, 0.45, 0.184);
  const sun = sign(g, "✦", 0, 0.557, 0.405, 0.464, 0.546, "#fff4a5");
  ring(g, metal, 0, -0.18, 0.165, 0.453, 0.031);
  const orbit = ring(g, metal, 0, -0.18, 0.254, 0.661, 0.027);
  orbit.scale.y = 0.28;
  orbit.rotation.z = 0.31;
  const pts = [
    [-0.353, -0.076],
    [0, 0.622],
    [0.353, -0.076],
    [-0.19, 0.256],
    [0.19, 0.256],
  ].map(([x, y]) => V(x, y, 0.355));
  for (let j of [0, 1, 3]) rod(g, metal, pts[j], pts[j + 1], 0.016);
  pts.forEach((p, i) =>
    ell(
      g,
      metal,
      ...p,
      i === 1 ? 0.084 : 0.031,
      i === 1 ? 0.084 : 0.031,
      0.035,
    ),
  );
  const shine = glow(g, 0xffce77, 0, 0.59, 0.39, 0.74, 0.71, 0.86);
  const rune = sign(g, "✦", 0, 0.028, 0.401, 0.67, 0.63);
  return { g, metal, rune, shine, sun };
}
export function notifications() {
  const layer = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 1000);
  cam.position.z = 410;
  const { g, metal, rune, shine, sun } = emblem(layer),
    r = rand(35);
  const gold = new T.PointLight(0xffebb7, 39000, 400);
  layer.add(gold, new T.HemisphereLight(0xffe6d9, 0xffac60, 1.59));
  const shower = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    lit(0xffdd8a),
    98,
  );
  shower.frustumCulled = false;
  layer.add(shower);
  const dust = Array.from({ length: 98 }, () => [
    r() * pi * 2,
    60 + r() * 290,
    r(),
  ]);
  const queue = [];
  let active, start;
  const toast = document.createElement("aside");
  toast.id = "awardToast";
  toast.setAttribute("role", "status");
  document.body.append(toast);
  on("unlock", (m) => {
    if (m.id === "beyond_the_horizon") {
      active = null;
      queue.unshift(m);
    } else queue.push(m);
  });
  on("reset", () => {
    queue.length = 0;
    active = null;
    toast.hidden = true;
  });
  toast.hidden = true;
  return function render(renderer, t) {
    if (!active && queue.length) {
      if (
        document.body.dataset.mode === "atlas" &&
        queue[0].id !== "beyond_the_horizon"
      )
        return;
      if (
        document.querySelector("dialog[open]") ||
        document.querySelector("#game:not([hidden])")
      )
        return;
      active = queue.shift();
      start = t;
      toast.hidden = false;
      const c = rewardColors[active.rarity];
      toast.style.setProperty("--tone", c);
      metal.color.set(c);
      toast.innerHTML =
        "<small>✦ SECRET ACHIEVEMENT UNLOCKED</small><b>" +
        active.title.toUpperCase() +
        "</b><span>" +
        active.description +
        "</span><em>" +
        active.rarity +
        "</em>";
      rune.visible = active.i !== 16;
      sun.visible = !rune.visible;
      if (rune.visible) {
        const ctx = rune.material.map.image.getContext("2d"),
          { width: w, height: h } = ctx.canvas;
        ctx.clearRect(0, 0, w, h);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = c;
        ctx.font = "bold " + h * 0.63 + "px Arial";
        ctx.fillText(
          [
            "Ω",
            "♥",
            "♞",
            "♛",
            "♧",
            "♡",
            "¶",
            "◎",
            "☾",
            "◈",
            "ϟ",
            "◇",
            "?",
            "☀",
            "⌘",
            "⧖",
            "✧",
            "∞",
            "✦",
            "♕",
          ][active.i],
          w / 2,
          h / 2,
        );
        rune.material.map.needsUpdate = true;
      }
      fx("award");
    }
    if (!active) return;
    const time = t - start,
      cosmic = active.i === 16;
    if (time > (cosmic ? 4.92 : 4.25)) {
      if (active.id === "master") emit("master");
      active = null;
      toast.hidden = true;
      return;
    }
    const k = ease(time / (cosmic ? 0.89 : 0.42)),
      end = ease((time - (cosmic ? 4.16 : 3.6)) / 0.65);
    toast.style.opacity = k * (1 - end);
    const b = toast.getBoundingClientRect(),
      x = b.left + 46,
      y = b.top + b.height * 0.5;
    cam.left = 0;
    cam.right = innerWidth;
    cam.top = innerHeight;
    cam.bottom = 0;
    cam.updateProjectionMatrix();
    const mild = matchMedia("(prefers-reduced-motion: reduce)").matches;
    g.position.set(x, innerHeight - y, 0);
    g.rotation.y = mild ? 0 : (1 - k) * 3 + 0.29 * Math.sin(time * 2.1);
    g.scale.setScalar(Math.max(0.01, 34 * k * (1 - end)));
    gold.position.set(x + 67 * Math.sin(time * 2.96), innerHeight - y + 43, 59);
    shine.material.opacity = 0.64 + 0.3 * Math.cos(time * 5);
    const mat = new T.Matrix4();
    dust.forEach(([a, d, u], j) => {
      const f = 1 - ease((time - 0.38 * u) / 0.69);
      const phone = innerWidth / innerHeight < 0.88;
      const dx = cosmic
          ? innerWidth * (phone ? 0.83 : 0.894) - x
          : Math.cos(a) * d,
        dy = cosmic ? y - innerHeight * (phone ? 0.22 : 0.33) : Math.sin(a) * d;
      mat.makeScale(1.15 + u, 1.15 + u, 0.9);
      mat.setPosition(
        x +
          dx * f +
          Math.cos(a) * (d * end + 71 * f * (1 - f)) +
          end * u * (b.width - 60),
        innerHeight - y + dy * f + Math.sin(a) * (d * end + 45 * f * (1 - f)),
        30,
      );
      if (mild || (!f && !end) || end > u) mat.makeScale(0, 0, 0);
      shower.setMatrixAt(j, mat);
    });
    shower.instanceMatrix.needsUpdate = true;
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(layer, cam);
    renderer.autoClear = true;
  };
}
