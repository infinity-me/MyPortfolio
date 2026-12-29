import { projects } from "./projects";
import { discover, emit } from "./records";
import * as T from "three";
import {
  V,
  pi,
  group,
  box,
  ell,
  sign,
  glow,
  ring,
  lit,
  ease,
  clamp,
} from "./shapes";
import { decorate } from "./loft";
import { reach, ramp } from "./actions";
import { perform } from "./performance";
import { fx, audio } from "./sound";
import { inspect, skill } from "./portfolio";
import { connectPortal } from "./edgePortal";
export const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const $ = (id) => document.getElementById(id);
export function story(
  office,
  cam,
  mouse,
  { enabled, film, skip, showQuick, hall },
) {
  const { room, visitor } = office,
    canvas = $("world"),
    ray = new T.Raycaster();
  const hit = ell(visitor.head, 0xffffff, 0, 0.026, 0, 0.151, 0.157, 0.132);
  hit.visible = false;
  let tapped = -10,
    sipping = -10,
    gaze = -10,
    tracking = 0,
    taps = 0,
    shake = false;
  const busy = () =>
    performance.now() / 1000 - Math.max(tapped, sipping) < 3.52;
  function activate(key, data) {
    discover("curious", key);
    if (key === "certificate") inspect(data);
    if (["rest", "gallery", "book", "object"].includes(key)) {
      clearHint();
      audio(true);
      emit("studioAction", { key, data });
    }
    if (key === "skill") skill(...data);
    if (key === "projects") showQuick();
    if (key === "window") gaze = performance.now() / 1000;
    if (key === "sip" && !busy()) sipping = performance.now() / 1000;
  }
  const headset = visitor.headset,
    pot = room.children.find((o) => o.userData.plant);
  let off = false,
    switchAt = -10,
    waterAt = -10;
  headset.userData.hint = "Headphones";
  headset.userData.click = () => {
    if (busy() || performance.now() / 1000 - switchAt < 1.48) return;
    audio(true);
    discover("curious", "headphones");
    switchAt = performance.now() / 1000;
    off = !off;
    fx("cloth");
  };
  const water = group(room);
  box(water, 0x278c8a, 0, 0, 0, 0.093, 0.139, 0.093, 0.023);
  box(water, 0xe1b172, 0, 0.079, 0, 0.036, 0.035, 0.04);
  const drops = Array.from({ length: 7 }, () =>
    ell(room, lit(0x79eafa), 0, 0, 0, 0.006, 0.012, 0.006),
  );
  if (pot) {
    pot.userData.hint = "Water the plant";
    pot.userData.click = () => {
      waterAt = performance.now() / 1000;
      discover("curious", "plant");
      fx("pluck");
    };
  }
  const env = decorate(office, activate);
  const portal = group(room),
    holo = group(portal, 2.514, 1.34, -0.832);
  holo.rotation.y = pi;
  const pill = box(
    holo,
    new T.MeshStandardMaterial({
      color: 0x451c17,
      emissive: 0xb34018,
      transparent: true,
      opacity: 0.76,
    }),
    0,
    0,
    0,
    1.177,
    0.291,
    0.065,
    0.032,
  );
  const edge = new T.LineSegments(
    new T.EdgesGeometry(new T.BoxGeometry(1.142, 0.267, 0.061)),
    new T.LineBasicMaterial({
      color: 0xffca8f,
      transparent: true,
      opacity: 0.63,
    }),
  );
  holo.add(edge);
  const sheen = box(
    holo,
    new T.MeshBasicMaterial({
      color: 0xffce92,
      transparent: true,
      opacity: 0.27,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    0,
    0,
    0.034,
    1.124,
    0.008,
    0.001,
  );
  sign(holo, "ENTER MY WORLD   ↗", 0, 0, 0.038, 1.062, 0.126, "#fff9dc");
  for (const s of [-1, 1])
    box(holo, lit(0xffbb85), 0, s * 0.143, 0, 1.105, 0.009, 0.073);
  glow(holo, 0xff8952, 0, 0, 0.045, 1.99, 0.68, 0.399);
  const wave = ring(portal, lit(0xffd997), 1.93, 1.34, -0.884, 0.193, 0.007);
  const arc = new T.CatmullRomCurve3([
    V(1.96, 1.34, -0.85),
    V(2.58, 1.82, -0.32),
    V(1.51, 2.33, 0.013),
    V(0.66, 1.65, 0.383),
    V(0.035, 1.19, 0.976),
  ]);
  const sparks = Array.from({ length: 40 }, (_, i) =>
    ell(
      portal,
      lit(i % 3 ? 0xffcc89 : 0xffffff),
      0,
      0,
      0,
      0.013,
      0.013,
      0.013,
      true,
    ),
  );
  const pulse = glow(portal, 0xff9944, 0, 0, 0, 0.91);
  const energy = new T.PointLight(0xff984c, 0, 3);
  portal.add(energy);
  let progress = 0,
    target = 0,
    auto = false,
    committed = false,
    dragged = false,
    resetting = false;
  let yaw = 0,
    pitch = 0,
    zoom = 1,
    aim = 0,
    tilt = 0,
    distance = 1;
  let pointers = new Map(),
    gesture = "",
    travel = 0,
    pinch = 0,
    previous = null;
  const gap = () => {
    const [a, b] = [...pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const movable = () =>
    enabled() && !auto && !committed && !document.querySelector("dialog[open]");
  connectPortal(
    () =>
      movable() && !dragged && progress < 0.001 && target === 0 && scrollY <= 1,
  );
  function setScroll(y) {
    if (!movable()) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    target = clamp(y / Math.max(1, max));
    window.scrollTo(0, target * max);
  }
  history.scrollRestoration = "manual";
  addEventListener("scroll", () => {
    if (movable())
      target = clamp(
        scrollY /
          Math.max(1, document.documentElement.scrollHeight - innerHeight),
      );
  });
  addEventListener(
    "wheel",
    (e) => {
      if (!enabled() || document.querySelector("dialog[open]")) return;
      e.preventDefault();
      if (movable()) {
        audio(true);
        setScroll(scrollY + e.deltaY * (e.deltaMode === 1 ? 29 : 1.23));
      }
    },
    { passive: false },
  );
  canvas.addEventListener("pointerdown", (e) => {
    if (!movable() || e.button !== 0 || progress > 0.15) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    travel = 0;
    gesture = e.pointerType === "mouse" ? "rotate" : "";
    if (pointers.size === 2) {
      gesture = "pinch";
      pinch = gap();
      travel = 20;
    }
  });
  // Capture vertical swipes independently once the director owns the camera.
  canvas.addEventListener("pointerdown", (e) => {
    if (movable() && progress > 0.15 && e.pointerType !== "mouse") {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      gesture = "scroll";
      travel = 22;
      canvas.setPointerCapture(e.pointerId);
    }
  });
  const hint = document.createElement("span");
  hint.id = "deskHint";
  document.body.append(hint);
  const halo = glow(room, 0xffbc5b, 0, 0, 0, 0.67, 0.63, 0.35);
  function clearHint() {
    hint.hidden = true;
    halo.visible = false;
  }
  canvas.addEventListener("pointerleave", clearHint);
  function pick(e) {
    clearHint();
    ray.setFromCamera(
      {
        x: (e.clientX / innerWidth) * 2 - 1,
        y: 1 - (e.clientY / innerHeight) * 2,
      },
      cam,
    );
    const face = ray.intersectObject(hit, false)[0];
    const first = ray
      .intersectObjects(
        room.children.filter((o) => o.visible),
        true,
      )
      .find(
        (v) =>
          v.object.isMesh &&
          v.object !== hit &&
          v.object.visible &&
          v.object.material.opacity > 0.35 &&
          v.object.parent !== holo,
      );
    if (headset.getObjectById(first?.object?.id)) {
      // The overhead band belongs to the hair hit area. Only the ear pads toggle wear.
      if (!off && first.object === headset.children[0]) return "head";
      return headset.userData.click;
    }
    if (
      face &&
      (!first ||
        face.distance <= first.distance + 0.025 ||
        first.object.parent === visitor.head)
    )
      return "head";
    for (let o = first?.object; o; o = o.parent) {
      const i = o.userData.project,
        label = projects[i]?.[0] || o.userData.hint;
      if (label && e.type === "pointermove") {
        hint.hidden = false;
        hint.textContent = "✦  " + label;
        hint.style.left =
          Math.max(
            7,
            Math.min(innerWidth - hint.offsetWidth - 8, e.clientX + 11),
          ) + "px";
        hint.style.top = Math.max(6, e.clientY - 40) + "px";
        halo.position.copy(first.point);
        halo.visible = true;
      }
      if (i !== undefined)
        return () => activate("object", { i, point: first.point });
      if (o.userData.click) return o.userData.click;
    }
  }
  canvas.addEventListener("pointermove", (e) => {
    if (!movable()) return;
    let prev = pointers.get(e.pointerId);
    if (!prev) {
      if (
        progress < 0.1 &&
        e.pointerType === "mouse" &&
        performance.now() - tracking > 148
      ) {
        tracking = performance.now();
        const what = pick(e);
        canvas.style.cursor = what ? "pointer" : "grab";
        if (what === "head" && tracking / 1000 - gaze > 6)
          gaze = tracking / 1000;
      }
      return;
    }
    const dx = e.clientX - prev.x,
      dy = e.clientY - prev.y;
    clearHint();
    travel += Math.hypot(dx, dy);
    if (travel < 5) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!gesture) gesture = Math.abs(dy) > Math.abs(dx) ? "scroll" : "rotate";
    if (gesture === "scroll") {
      if (dy > 0 && scrollY <= 0) return;
      setScroll(scrollY - dy * 1.65);
      audio(true);
      return;
    }
    if (gesture === "pinch") {
      if (pointers.size !== 2) return;
      const next = gap();
      distance = T.MathUtils.clamp(
        (distance * pinch) / Math.max(next, 1),
        0.76,
        1.29,
      );
      pinch = next;
    }
    if (progress > 0.15) return;
    dragged = true;
    resetting = false;
    aim += dx * 0.0075;
    tilt = T.MathUtils.clamp(tilt + dy * 0.005, -0.27, 1.28);
  });
  function release(e) {
    if (
      !pointers.delete(e.pointerId) ||
      !movable() ||
      travel >= 5 ||
      progress > 0.15 ||
      e.type !== "pointerup" ||
      gesture === "pinch"
    )
      return;
    const what = pick(e);
    if (what === "head" && !busy()) {
      audio(true);
      fx("tap");
      discover("curious", "tap");
      emit("context", "tap");
      tapped = performance.now() / 1000;
      shake = ++taps > 1 && !shake && Math.random() < 0.55;
    } else if (typeof what === "function") what();
  }
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
    canvas.addEventListener(event, release);
  function restoreCamera() {
    aim = Math.round(yaw / (pi * 2)) * pi * 2;
    tilt = 0;
    distance = 1;
    resetting = true;
  }
  $("resetView").onclick = restoreCamera;
  $("resetView").onpointerup = (e) => {
    if (e.pointerType === "touch") restoreCamera();
  };
  $("scrollCue").onclick = () => begin();
  function begin() {
    if (!enabled() || auto || committed) return;
    audio(true);
    if (reduced.matches) {
      skip();
      return;
    }
    auto = true;
    target = 1;
  }
  function reset() {
    clearHint();
    progress = target = 0;
    auto = committed = dragged = resetting = contacted = false;
    previous = null;
    visitor.expression(0, 0, 0);
    yaw = aim = pitch = tilt = 0;
    zoom = distance = 1;
    gaze = sipping = tapped = -10;
    pointers.clear();
    window.scrollTo(0, 0);
    portal.visible = false;
    visitor.root.position.set(0, 0, 0);
    visitor.root.rotation.y = 0;
    office.seat.position.z = 0;
    office.mug.position.set(0.568, 0.83, 0.528);
    office.mug.rotation.x = 0;
    document.body.classList.remove("orbit", "telling");
    document.body.style.removeProperty("--story");
    canvas.style.cursor = "";
  }
  let contacted = false;
  function update(t, dt) {
    const before = progress;
    if (!document.querySelector("dialog[open]")) {
      if (reduced.matches && target > 0.15) {
        skip();
        return;
      }
      if (committed) target = 1;
      const rate =
        progress < 0.15
          ? 0.47
          : progress < 0.35
            ? 0.216
            : progress < 0.55
              ? 0.185
              : progress < 0.75
                ? 0.139
                : progress < 0.837
                  ? 0.104
                  : progress < 0.863
                    ? 0.052
                    : progress < 0.9
                      ? 0.104
                      : 0.0325;
      const change = target - progress;
      progress += Math.sign(change) * Math.min(Math.abs(change), dt * rate);
      if (auto || committed)
        window.scrollTo(
          0,
          progress * (document.documentElement.scrollHeight - innerHeight),
        );
    }
    const p = progress;
    if (before !== p) {
      for (const [at, sound] of [
        [0.2, "chair"],
        [0.35, "cloth"],
        [0.58, "step"],
        [0.655, "step"],
        [0.73, "step"],
        [0.913, "step"],
        [0.932, "step"],
        [0.951, "step"],
        [0.975, "chair"],
      ])
        if ((before - at) * (p - at) <= 0 && before !== at) fx(sound);
    }
    if (auto && p < 0.15) target = 1;
    const moving = ease((p - 0.15) / 0.231),
      blend = 1 - ease((p - 0.965) / 0.035);
    document.body.classList.toggle("orbit", dragged);
    document.body.classList.toggle("telling", p > 0.15 || auto);
    document.body.style.setProperty("--story", p);
    env.animate(reduced.matches ? 0 : t, false);
    office.draw(t, -1, cam, cam.aspect < 0.8, mouse);
    const damp = 1 - Math.exp(-dt * 10);
    yaw += (aim - yaw) * damp;
    pitch += (tilt - pitch) * damp;
    zoom += (distance - zoom) * damp;
    if (
      resetting &&
      Math.abs(yaw - aim) + Math.abs(pitch) + Math.abs(zoom - 1) < 0.015
    ) {
      dragged = resetting = false;
      aim = yaw = pitch = tilt = 0;
      distance = zoom = 1;
    }
    const hero = cam.position.clone(),
      baseTarget = cam.aspect < 0.8 ? V(0.22, 0.81, 0.55) : V(0.74, 1.12, 0.49);
    const theta = Math.atan2(hero.x, -hero.z) + yaw,
      rotation = Math.min(
        1,
        Math.abs(yaw) * 1.67 + Math.abs(pitch) + Math.abs(zoom - 1),
      );
    const radius = Math.hypot(hero.x, hero.z) * zoom;
    const z = Math.min(1.88, -Math.cos(theta) * radius);
    const pos = V(
      T.MathUtils.clamp(Math.sin(theta) * radius, -3.03, 3.03),
      Math.min(2.933, Math.max(hero.y + pitch, z > 0.28 ? 1.92 : 1.23)),
      Math.max(-2.76, z),
    );
    if (z > 0.1) pos.y = Math.max(pos.y, 1.58 + ease((z - 0.1) / 0.45) * 0.559);
    const narrow = cam.aspect < 0.8;
    const track = ease((p - 0.46) / 0.32) * (1 - ease((p - 0.91) / 0.063));
    const focus = ease((p - 0.756) / 0.085) * (1 - ease((p - 0.86) / 0.057));
    const frame = V(2.44, 1.61, -1.76)
      .lerp(V(1.32, 1.48, -2.87), track)
      .lerp(V(1.49, 1.46, -2.22), focus);
    if (narrow) {
      frame.x = 1.11 + 1.05 * track;
      frame.z = -2.79 - 0.46 * track;
    }
    const center = V(0.08, 1.01, -0.17)
      .lerp(V(1.86, 1.165, -0.468), track)
      .lerp(V(1.947, 1.408, -0.629), focus);
    if (narrow) center.x += 0.243 * track;
    if (p > 0.15 && !previous)
      previous = {
        pos: pos.clone(),
        aim: baseTarget.clone().lerp(V(0, 1.28, 0), rotation),
      };
    if (p <= 0.15) previous = null;
    const targetPoint = baseTarget.clone().lerp(V(0, 1.28, 0), rotation);
    if (previous) {
      // Follow an arc around the desk rather than taking a shortcut through the sitter.
      const a = Math.atan2(previous.pos.x, -previous.pos.z),
        b = Math.atan2(frame.x, -frame.z);
      const u = a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * moving;
      const len = T.MathUtils.lerp(
        Math.hypot(previous.pos.x, previous.pos.z),
        Math.hypot(frame.x, frame.z),
        moving,
      );
      pos.set(
        Math.sin(u) * len,
        T.MathUtils.lerp(previous.pos.y, frame.y, moving),
        Math.min(1.88, -Math.cos(u) * len),
      );
      pos.y = Math.max(pos.y, 1.54 + 0.61 * ease(pos.z / 0.41));
      pos.lerp(hero, 1 - blend);
      targetPoint
        .copy(previous.aim)
        .lerp(center, moving)
        .lerp(baseTarget, 1 - blend);
    }
    // Stay inside the room and clear the window shelf, plant and drapes throughout the arc.
    pos.x = T.MathUtils.clamp(pos.x, -3.03, 2.94);
    pos.z = Math.max(-2.82 - (narrow ? 0.45 * track : 0), pos.z);
    pos.z = Math.min(pos.z, 1.87 - 0.81 * ease((pos.x - 1.41) / 0.49));
    pos.y = Math.max(pos.y, 1.23 + 0.915 * ease((pos.z - 0.04) / 0.48));
    cam.position.copy(pos);
    cam.lookAt(targetPoint);
    cam.fov +=
      (narrow ? 19 : 12) * Math.max(rotation * (1 - moving), moving) * blend;
    if (narrow)
      cam.fov +=
        track *
        Math.max(
          0,
          Math.min(
            35,
            2 * T.MathUtils.radToDeg(Math.atan(0.458 / cam.aspect)) - 70,
          ),
        );
    cam.updateProjectionMatrix();
    const time = t - tapped;
    const tip = perform(
      office,
      t,
      p,
      p > 0.9,
      time < 3.5 && p < 0.15 ? time : -1,
      p < 0.15 ? Math.max(0, 1 - (t - gaze) * 0.73) : 0,
      t - sipping < 3.1 && p < 0.15 ? t - sipping : -1,
      shake,
      Math.atan2(pos.x, pos.z - 0.13),
    );
    const seconds = t - switchAt,
      elapsed = t - waterAt,
      move = off ? ramp(seconds, 0.31, 1.12) : 1 - ramp(seconds, 0.31, 1.12);
    if (move > 0) {
      if (headset.parent !== room) room.add(headset);
      headset.position
        .copy(visitor.head.getWorldPosition(V()))
        .lerp(V(-0.655, 0.846, 0.46), move);
      headset.position.y += 0.24 * Math.sin(move * pi);
      headset.rotation.set(-move * 1.4, 0, 0.15 * move);
    } else if (headset.parent !== visitor.head) {
      visitor.head.add(headset);
      headset.position.setScalar(0);
      headset.rotation.set(0, 0, 0);
    }
    water.visible = elapsed >= 0 && elapsed < 2.81 && p < 0.1;
    drops.forEach((d, j) => {
      d.visible = water.visible && elapsed > 0.86 && elapsed < 2.02;
      d.position.set(
        0.737,
        1.01 - ((elapsed * 2.33 + j / 7) % 1) * 0.148,
        0.674,
      );
    });
    if ((water.visible || seconds < 1.52) && p < 0.1) {
      const q = visitor.pose();
      if (water.visible) {
        const k = ramp(elapsed, 0.03, 0.84) * (1 - ramp(elapsed, 2, 2.78));
        const dest = V(0.48, 0.844, 0.412).lerp(V(0.646, 1.034, 0.605), k);
        reach(q, visitor, dest, k);
        water.position.copy(dest);
        water.rotation.z = -1.68 * k;
        water.scale.setScalar(k);
      } else {
        const k = ramp(seconds, 0, 0.31) * (1 - ramp(seconds, 1.12, 1.51));
        reach(
          q,
          visitor,
          headset.getWorldPosition(V()).add(V(-0.115, 0, 0)),
          k,
          1,
        );
      }
      visitor.render(q, false, t);
    }
    portal.visible = p > 0.47;
    if (portal.visible) {
      // The button only starts to move after the index fingertip reaches its left face.
      if (
        !committed &&
        p > 0.815 &&
        p < 0.875 &&
        tip.x >= 2.514 - 1.177 / 2 &&
        Math.abs(tip.y - 1.34) < 0.145 &&
        Math.abs(tip.z + 0.832) < 0.033
      ) {
        committed = true;
        wave.position.copy(tip);
        fx("flick");
      }
      const burst = committed ? ease((p - 0.85) / 0.048) : 0,
        flow = ease((p - 0.875) / 0.117);
      holo.position.x = 2.514 + 0.195 * burst;
      holo.rotation.y = pi - 1.46 * burst;
      holo.scale.setScalar(
        Math.max(0.0001, ease((p - 0.472) / 0.22) * (1 - burst)),
      );
      pill.material.emissiveIntensity = 0.67 + burst * 3;
      sheen.position.y = 0.125 * Math.sin(p * 35);
      edge.material.opacity = 0.52 + 0.25 * Math.sin(p * 48) + 0.18 * burst;
      wave.visible = committed && burst < 1;
      wave.scale.setScalar(0.14 + burst * 2.14);
      if (p > 0.876 && !contacted) {
        contacted = true;
        fx("energy");
      }
      sparks.forEach((o, j) => {
        const k = clamp(flow - j * 0.0048 * (1 - ease((flow - 0.79) / 0.21)));
        o.position.copy(arc.getPoint(k));
        const spray = (1 - flow) * (0.032 + 0.072 * burst);
        o.position.y += Math.sin(j * 0.31 + t * 7) * spray;
        o.position.x += Math.cos(j * 0.31 + t * 7) * spray;
        o.scale.setScalar(
          (0.021 - j * 0.00029) * burst * (1 - ease((flow - 0.85) / 0.15)),
        );
      });
      pulse.position.copy(arc.getPoint(flow));
      pulse.material.opacity = burst * (1 - ease((p - 0.99) / 0.01));
      energy.position.copy(pulse.position);
      energy.intensity = pulse.material.opacity * 1.267;
    }
    if (p >= 1) {
      contacted = false;
      reset();
      film();
    }
  }
  reset();
  return { update, begin, reset, env };
}
