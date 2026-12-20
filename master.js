import * as T from "three";
import { V, pi, tau, group, rod, glow, lit, rand, sign, ease } from "./shapes";
import { earned, profile, on } from "./records";
import { bar, motion, ramp } from "./actions";
import { cosmicChord, fx } from "./sound";
import { buildRobot } from "./robot";
import { site } from "./districts";

export function tribute({ cam, walk, player, hub, finish }) {
  const star = group(hub.root, 0, 13, 0),
    stage = group(hub.root),
    randf = rand(953);
  const pts = [
    [-3.4, -2],
    [-1.76, 1],
    [0, 4],
    [1.76, 1],
    [3.4, -2],
    [-2.24, 0.16],
    [2.24, 0.16],
  ].map(([x, y]) => V(x, y, 0));
  for (let j = 0; j < pts.length; j++) {
    glow(star, 0xffcb74, ...pts[j], 1.97, 1.97, 1.37);
    if (j && j !== 5) rod(star, lit(0xffd584), pts[j - 1], pts[j], 0.019);
  }
  const trail = Array.from({ length: 24 }, () =>
    glow(hub.root, randf() < 0.5 ? 0x91ffff : 0xffdb6e, 0, 0, 0, 0.14),
  );
  const light = new T.PointLight(0xffcd62, 0, 17);
  light.position.set(0, 7, 4.7);
  stage.add(light);
  const city = [],
    leaves = [];
  for (let i = 0; i < 7; i++) {
    const p = site(i, 36);
    city.push(glow(stage, 0xffda9e, p.x, 5, p.z, 16, 16, 0.41));
    for (let j = 0; j < 9; j++) {
      const o = sign(
        stage,
        ["λ", "JS", "{}", "TS", "</>", "∞", "✦"][i],
        0,
        0,
        0,
        0.896,
        0.65,
        "#ffda81",
      );
      leaves.push({
        o,
        p: p.clone().add(V((randf() - 0.5) * 10, 4 + randf() * 2, randf() * 5)),
        delay: randf() * 2,
        j,
      });
    }
  }
  const ami = buildRobot(stage);
  glow(ami.root, 0xffbf38, 0, 0.16, -0.09, 0.91, 0.9, 0.89);
  const ui = bar("crown");
  function end() {
    ui.hide();
    stage.visible = false;
    finish();
  }
  let last = -1;
  stage.visible = star.visible = false;
  trail.forEach((o) => (o.visible = false));
  function animate(t, running, sec) {
    const active = earned("master");
    const p = player.root.position;
    star.visible = active && (running || profile.preference.constellation);
    star.rotation.y = 0.27 * Math.sin(0.68 * t);
    star.scale.setScalar(running ? 0.01 + ease((sec - 3) / 3) : 1);
    stage.visible = running;
    for (let i = trail.length - 1; i >= 0; i--) {
      const o = trail[i];
      o.visible = active && !running && walk.velocity.length() > 1;
      o.position.copy(i ? trail[i - 1].position : p);
      if (!i) o.position.y += 0.54 + 0.32 * Math.sin(8 * t);
      o.material.opacity = (1 - i / trail.length) * 0.93;
    }
    if (!running) {
      last = -1;
      return;
    }
    let s = motion() ? sec : Math.max(sec, 10);
    const k = ramp(s, 2.2, 14.42),
      angle = 1.24 * k;
    cam.position.set(
      Math.sin(angle) * (12 + k * 65),
      2.71 + k * 123,
      Math.cos(angle) * (14 + 78 * k),
    );
    cam.lookAt(0, 2.11 + k * 3, 9 * (1 - ramp(s, 1, 8)));
    const radius = cam.position.length() * 0.045;
    ami.root.position.copy(V(-1.45, 1.22, 10.58)).lerp(
      V(-0.14 * radius, 0.04 * radius, -radius)
        .applyQuaternion(cam.quaternion)
        .add(cam.position),
      ramp(s, 1.6, 4.37),
    );
    ami.root.scale.setScalar(1.98 * (1 - ramp(s, 1.5, 4)) + 0.617 * radius);
    ami.root.lookAt(cam.position);
    ami.root.rotateY(tau * ramp(s, 5.1, 6.6));
    ami.pose(t, "love", true, 1);
    city.forEach(
      (o, i) =>
        (o.material.opacity =
          0.75 * ramp(s, 1, 5) * (0.55 + 0.45 * Math.sin(s * 3.02 + i * 0.15))),
    );
    light.intensity = 137 * ramp(s, 0, 2) * (1 + 0.19 * Math.sin(4 * t));
    leaves.forEach(({ o, p, delay, j }) => {
      const a = ramp(s, delay + 1, delay + 8);
      o.position.copy(p).lerp(star.position, a);
      o.position.y += Math.sin(pi * a) * 12;
      o.position.applyAxisAngle(V(0, 1, 0), a * 4);
      o.lookAt(cam.position);
      o.rotateZ(t * 0.67 + j);
      o.material.opacity = Math.sin(a * pi);
    });
    const index = s < 4.85 ? 0 : s < 9.23 ? 1 : 2;
    if (last !== index) {
      last = index;
      cosmicChord(index * 2);
      const title = [
        "You've explored every corner of my creator's world.",
        "But curiosity never really ends, does it?",
        "You didn't just visit this world. You became part of it.",
      ][index];
      ui.show(title, { [index === 2 ? "Return to plaza" : "Skip"]: end });
      if (
        index < 2 &&
        profile.preference.voice &&
        !profile.preference.quiet &&
        document.getElementById("sound").getAttribute("aria-pressed") ===
          "true" &&
        window.speechSynthesis
      ) {
        const speech = new SpeechSynthesisUtterance(title);
        speech.pitch = 1.2;
        speech.volume = 0.56;
        window.speechSynthesis.speak(speech);
      }
      if (index === 2) {
        const h = document.createElement("h2");
        h.textContent = "MASTER OF AMANVERSE";
        ui.el.prepend(h);
        fx("award");
      }
    }
  }
  return { animate, end };
}
