import * as T from "three";
import { profile, earned, unlock, save } from "./records";
import { buildRobot } from "./robot";
import { group, V, glow, ell, lit, ease, rand, pi } from "./shapes";
import { contact } from "./portfolio";
import { cosmicChord, fx } from "./sound";
const $ = (id) => document.getElementById(id);
const lines = [
  "Everything I've built so far is just one planet.",
  "And there's an entire universe left to explore.",
  "No limits to learning.",
  "No boundaries to creating.",
  "Endless possibilities to make a difference.",
  "— Maurya Aman Satyendra",
];
const speech = [
  "You know what's funny?",
  "My creator built this entire universe...",
  "And he still thinks he's just getting started.",
];
export function beyond(go) {
  const host = $("atlas"),
    text = $("verse"),
    lite = matchMedia("(prefers-reduced-motion:reduce)");
  const chapter = document.createElement("div");
  chapter.id = "beyond";
  chapter.innerHTML = `<div id="chapter"><small>THE FINAL DISCOVERY</small><h2>BEYOND AMANVERSE</h2></div>
 <div id="invite"><button id="earth">Return to Earth</button><button id="connect">Let's Build Something Together</button></div>
 <div id="monologue"></div><button id="skipStars">Skip cinematic</button><button id="star" aria-label="A distant star"><span>There's always something more to discover.</span></button>
 <div id="limit">The universe isn't my limit.<br>It's my starting point.<small>— Maurya Aman Satyendra</small></div>`;
  host.append(chapter);
  chapter.hidden = true;
  const stage = new T.Scene(),
    cam = new T.OrthographicCamera(0, 1, 1, 0, 0.1, 2400);
  cam.position.z = 980;
  stage.add(new T.HemisphereLight(0xffffff, 0x8ed7ff, 1.94));
  const light = new T.DirectionalLight(0xffdfc4, 2.81);
  light.position.set(-2, 3, 4);
  stage.add(light);
  const ami = buildRobot(stage);
  const star = glow(stage, 0xffedb9, 0, 0, 0, 72, 72, 1.2);
  const flare = group(stage);
  for (let a of [0, pi / 2])
    ell(flare, lit(0xffffff), 0, 0, 1, 1.14, 14, 1, true).rotation.z = a;
  const dust = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    lit(0xffe6ae),
    234,
  );
  dust.frustumCulled = false;
  stage.add(dust);
  const r = rand(721),
    dots = Array.from({ length: 234 }, () => [r(), r(), r(), r()]);
  const constellation = group(stage);
  const knots = [
    [-69, -38],
    [-40, 7],
    [-20, 42],
    [0, 73],
    [20, 42],
    [40, 7],
    [69, -38],
  ].map(([x, y]) => V(x, y, 0));
  const stars = knots.map((pt) =>
    glow(constellation, 0xcbe8ff, ...pt, 23, 23, 0.87),
  );
  const path = new T.Line(
    new T.BufferGeometry().setFromPoints([...knots, knots[5], knots[1]]),
    new T.LineBasicMaterial({ color: 0xffde8e, transparent: true }),
  );
  constellation.add(path);
  let start = null,
    returning = -10,
    clock = 0,
    skip = false,
    friend = false,
    showFriend = false,
    spoken = -1,
    last = -1,
    special = -99,
    replay = false;
  const stopVoice = () => {
    if (spoken >= 0) window.speechSynthesis?.cancel();
    spoken = -1;
  };
  function end() {
    start = null;
    returning = -10;
    special = -99;
    stopVoice();
    chapter.hidden = true;
    text.replaceChildren();
    text.style.opacity = 0;
    host.classList.remove("finale");
    delete host.dataset.chapter;
  }
  function begin(t, manual = false) {
    stopVoice();
    const first = unlock("beyond_the_horizon");
    friend = !!profile.preference.friend;
    showFriend = friend && (!profile.amiFinale || manual);
    skip = lite.matches || (!first && !manual && !showFriend);
    last = -1;
    start = t;
    special = -99;
    chapter.hidden = false;
    host.classList.add("finale");
    text.innerHTML = lines
      .map((l, i) => '<div class="line l' + i + '">' + l + "</div>")
      .join("");
  }
  $("skipStars").onclick = () => {
    if (host.dataset.chapter === "idle") begin(clock, true);
    else {
      skip = true;
      stopVoice();
    }
  };
  $("connect").onclick = () => contact("cosmic");
  $("earth").onclick = () => go(0);
  $("star").onclick = () => {
    special = clock;
    unlock("infinite");
    fx("star");
    $("star").classList.add("hinted");
  };
  function update(t, current, goal) {
    clock = t;
    if (start === null && current >= 3.91 && goal > 3.97) {
      begin(t, replay);
      replay = false;
    }
    if (start === null) return null;
    if (goal < 3.96) {
      if (returning < 0) {
        returning = t;
        stopVoice();
      }
      if (current < 3.21 || lite.matches) {
        end();
        returning = -10;
        return null;
      }
    } else returning = -10;
    const fade = returning < 0 ? 1 : 1 - ease((t - returning) / 0.51),
      elapsed = t - start,
      sec = skip ? 40 : elapsed;
    const cameo = showFriend ? 7.35 : 0,
      offset = 5.35 + cameo;
    const moments = [
      offset,
      offset + 2.64,
      offset + 5.13,
      offset + 7.1,
      offset + 9.1,
      offset + 11.43,
    ];
    const final = sec > offset + 13.67,
      starTime = clock - special;
    if (starTime > 2) $("star").classList.remove("hinted");
    if (
      spoken >= 0 &&
      $("sound").getAttribute("aria-pressed") !== "true" &&
      window.speechSynthesis?.speaking
    )
      window.speechSynthesis.cancel();
    const state = $("sheet").open
      ? "contact"
      : returning >= 0
        ? "return"
        : final
          ? "idle"
          : sec < 2.84
            ? "departure"
            : sec < offset
              ? "reveal"
              : "message";
    host.dataset.chapter = state;
    const bubble = $("monologue"),
      title = $("chapter");
    title.style.opacity =
      fade * ease((sec - 2.47) / 0.86) * (1 - ease((sec - 4.54) / 0.76));
    title.style.letterSpacing =
      0.23 + 0.2 * (1 - ease((sec - 2.4) / 2.59)) + "em";
    const hidden = ease(starTime / 0.53) * (1 - ease((starTime - 4.1) / 1.04));
    $("limit").style.opacity = hidden * fade;
    text.style.opacity = fade * (1 - hidden);
    [...text.children].forEach((el, i) => {
      const show = ease((sec - moments[i]) / 0.87);
      el.style.opacity = show;
      el.style.transform = "translateY(" + (1 - show) * 10 + "px)";
      el.style.filter = show === 1 ? "none" : "blur(" + (1 - show) * 6 + "px)";
      if (i === 5)
        el.style.clipPath =
          "inset(0 " + 100 * (1 - ease((sec - moments[i]) / 1.91)) + "% 0 0)";
      if (sec >= moments[i] && i > last) {
        last = i;
        if (!skip) cosmicChord(i);
      }
    });
    const intro = Math.min(2, Math.floor((sec - 5.29) / 2.36));
    if (
      showFriend &&
      intro >= 0 &&
      sec < offset - 0.04 &&
      !skip &&
      returning < 0
    ) {
      if (spoken !== intro) {
        spoken = intro;
        bubble.textContent = speech[intro];
        if (
          profile.preference.voice &&
          $("sound").getAttribute("aria-pressed") === "true" &&
          window.speechSynthesis
        ) {
          const line = new SpeechSynthesisUtterance(speech[intro]);
          line.pitch = 1.2;
          line.rate = 1.06;
          line.volume = 0.54;
          window.speechSynthesis.speak(line);
        }
      }
      bubble.style.opacity = 1 - hidden;
    } else bubble.style.opacity = 0;
    if (showFriend && !skip && sec >= offset && !profile.amiFinale) {
      profile.amiFinale = true;
      save();
    }
    $("skipStars").textContent = final ? "↻ Replay" : "Skip cinematic";
    $("invite").hidden = !final || returning >= 0;
    $("invite").inert = hidden > 0.5;
    $("invite").style.opacity =
      fade * ease((sec - offset - 13.67) / 0.91) * (1 - hidden);
    $("star").hidden = !final || returning >= 0;
    const progress = lite.matches
      ? 1
      : skip
        ? ease(elapsed / 1.86)
        : ease(sec / 8.16);
    return {
      progress,
      sec,
      offset,
      fade,
      starTime,
      final,
      exit: returning >= 0,
      hidden,
    };
  }
  function draw(renderer, data, t, hover) {
    if (!data) return;
    const w = innerWidth,
      h = innerHeight,
      phone = w / h < 0.88;
    const { sec, offset, fade, starTime, hidden } = data;
    cam.right = w;
    cam.top = h;
    cam.updateProjectionMatrix();
    const x = phone ? w * 0.83 : w * 0.894,
      y = phone ? h * 0.78 : h * 0.67;
    $("star").style.left = x + "px";
    $("star").style.top = h - y + "px";
    flare.position.set(x, y, 0);
    star.position.copy(flare.position);
    const twinkle =
      fade * (0.71 + 0.26 * Math.cos(2 * t) + 1.8 * Math.exp(-sec * sec));
    star.material.opacity = twinkle;
    flare.scale.setScalar(twinkle);
    ami.root.visible = friend;
    if (friend) {
      const enter = ease(sec / 2.24),
        look =
          ease((sec - 4.53) / 0.98) * (1 - ease((sec - offset + 0.56) / 1.8));
      ami.root.position.set(
        (phone ? 0.143 : 0.475) * w,
        (phone ? h * 0.752 : h * 0.25) +
          (lite.matches ? 0 : Math.sin(t * 1.48) * 4),
        10,
      );
      ami.root.scale.setScalar(
        Math.min(410, w * 0.67, h * 0.55) * enter * fade,
      );
      ami.root.rotation.y =
        (phone ? 1.72 : 1.93) * (1 - look) + 0.036 * Math.sin(t * 3);
      ami.root.rotation.z = look * 0.046 * Math.sin(t * 2.4);
      ami.pose(t, look > 0.5 ? "joy" : "curious");
    }
    const a =
      ease((sec - offset - 11.15) / 1.49) *
      (1 - ease((sec - offset - 14.61) / 2.91));
    constellation.position.set(
      w * (phone ? 0.47 : 0.551),
      h * (phone ? 0.85 : 0.71),
      0,
    );
    constellation.scale.setScalar(phone ? 0.49 : Math.min(1, w / 1110));
    path.material.opacity = a * 0.65;
    stars.forEach(
      (s, i) => (s.material.opacity = a * (1 + 0.34 * Math.sin(i + t))),
    );
    const m = new T.Matrix4();
    dots.forEach(([u, v, d, k], i) => {
      let px = (u * w + t * d * 3) % w,
        py = (v * h + Math.sin(d * 8 + t * 0.33) * 9 + h) % h,
        size = 0.37 + d * 0.87;
      if (i < 108) {
        const radius = starTime * (26 + 135 * d);
        px = x + Math.cos(k * pi * 2) * radius;
        py = y + Math.sin(k * pi * 2) * radius;
        size =
          2.56 * ease(starTime / 0.17) * (1 - ease((starTime - 0.49) / 1.79));
        if (sec < 5.19 && !lite.matches) {
          const q = ease((sec - 1.53 - u * 0.68) / 1.36),
            gone = ease((sec - 3.27 - v * 0.41) / 1.13);
          px =
            w * (0.06 + u * (phone ? 0.88 : 0.39)) +
            (1 - q) * Math.cos(22 * k) * 99;
          py =
            h * (phone ? 0.48 : 0.564) +
            v * 28 +
            (1 - q) * Math.sin(k * 31) * 163;
          size = (1 - gone) * q * (0.38 + 0.91 * d);
        }
        if (starTime > 3.85 && starTime < 5.43 && !lite.matches) {
          px =
            w * (phone ? 0.09 : 0.07) +
            u * w * 0.41 +
            Math.cos(k * 33) * (starTime - 3.85) * 47;
          py = h * (phone ? 0.36 : 0.52) + v * 92 + 40 * (starTime - 3.85);
          size = 1.33 * hidden;
        }
      } else {
        const dx = px - (hover.x + 1) * 0.5 * w,
          dy = py - (hover.y + 1) * 0.5 * h;
        const n = Math.exp(-(dx * dx + dy * dy) / 4800);
        px += n * dx * 0.54;
        py += n * dy * 0.54;
        size += n * 2.39;
      }
      if (lite.matches && i < 108) size = 0;
      m.makeScale(size * fade, size * fade, 1);
      m.setPosition(px, py, -5);
      dust.setMatrixAt(i, m);
    });
    dust.instanceMatrix.needsUpdate = true;
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(stage, cam);
    renderer.autoClear = true;
  }
  return {
    update,
    draw,
    end,
    repeat() {
      replay = true;
    },
  };
}
