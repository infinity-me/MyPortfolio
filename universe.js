import * as T from "three";
import { beyond } from "./beyond";
import { site } from "./districts";
import { V, pi, clamp, ease } from "./shapes";
import { projects } from "./projects";
import { radial, angle } from "./plaza";
import { atmosphere } from "./sound";
import { cosmos } from "./cosmos";
import { campusPoint } from "./landmarks";
const $ = (id) => document.getElementById(id);
const labels = ["Player", "Aerial", "World", "Planet", "Space"];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const up = V(0, 1, 0),
  right = V(1, 0, 0),
  forward = V(0, 0, -1);
export function atlas({
  renderer,
  scene,
  camera,
  hub,
  player,
  onReturn,
  onSelect,
}) {
  const canvas = renderer.domElement,
    skycam = new T.PerspectiveCamera(55, 1, 0.6, 7500);
  const panel = $("atlas"),
    markers = $("markers"),
    texts = $("verse"),
    tooltip = $("future");
  const cityMap = new T.WebGLRenderTarget(
    innerWidth > 800 ? 1536 : 1024,
    innerWidth > 800 ? 1536 : 1024,
    { samples: 2 },
  );
  const orb = cosmos(cityMap.texture);
  const mapcam = new T.OrthographicCamera(-70, 70, 70, -70, 0.1, 90);
  mapcam.up.copy(forward);
  mapcam.position.set(0, 60, 0);
  mapcam.lookAt(0, 0, 0);
  const mapLayer = new T.Scene(),
    composite = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  composite.position.z = 1;
  const reducedRT = new T.WebGLRenderTarget(1, 1, { samples: 1 });
  const blend = new T.MeshBasicMaterial({
    map: reducedRT.texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  mapLayer.add(new T.Mesh(new T.PlaneGeometry(2, 2), blend));
  let current = 0,
    goal = 0,
    open = false,
    azimuth = 0,
    pan = V(),
    memo,
    stamp = -1,
    baked = false,
    selection;
  const drag = new Map(),
    spin = new T.Quaternion(),
    ray = new T.Raycaster();
  const hover = new T.Vector2(3, 3);
  const levels = $("levels");
  levels.replaceChildren();
  function go(n) {
    goal = T.MathUtils.clamp(n, 0, 4);
    if (goal < 0.08) goal = 0;
  }
  // Settle at the nearest camera stop when a wheel or pinch finishes mid-blend.
  let settleAt = 0;
  function zoomBy(delta) {
    go(goal + delta);
    settleAt = performance.now() + 190;
  }
  labels.forEach((label, i) => {
    if (!i) return;
    const button = document.createElement("button");
    button.textContent = label;
    button.onclick = () => go(i);
    levels.append(button);
  });
  const [plus, minus] = $("zoom").children;
  plus.onclick = () => go(Math.ceil(goal) - 1);
  minus.onclick = () => go(Math.floor(goal) + 1);
  $("returnPlayer").onclick = () => go(0);
  const pins = [
    ...projects.map(([title, kind], i) => ({
      title,
      kind,
      p: site(i, 38),
      i,
    })),
    { title: "Gallery", kind: "Hall of Achievements", p: V(0, 0, 37), i: 7 },
    { title: "UIET", kind: "University campus", p: campusPoint(39), i: 8 },
    { title: "Plaza", kind: "Four pioneers", p: V(), i: -1 },
    { title: "You", kind: "Your current location", p: V(), i: -2 },
  ].map((pin) => {
    const el = document.createElement("button");
    el.textContent = pin.title;
    el.title = pin.kind;
    if (pin.i === -2) el.className = "player";
    el.onpointerenter = () =>
      (el.textContent = pin.i === -2 ? pin.kind : pin.title + " · " + pin.kind);
    el.onpointerleave = () => (el.textContent = pin.title);
    el.onclick = () => {
      if (pin.i !== -2) selection = pin.i;
      go(0);
    };
    markers.append(el);
    return { ...pin, el };
  });
  function showWorld(active) {
    hub.root.visible = active || memo.index < 0;
    if (memo.index >= 0) memo.level.root.visible = !active;
    player.root.visible = !active || memo.index < 0;
    scene.fog = active ? null : memo.fog;
  }
  function bake() {
    if (baked) return;
    showWorld(true);
    hub.animate(performance.now() / 1000, 1, -1, 0, 2);
    player.root.visible = false;
    renderer.setRenderTarget(cityMap);
    renderer.render(scene, mapcam);
    renderer.setRenderTarget(null);
    showWorld(false);
    baked = true;
  }
  function enter(level, index, start, replay) {
    if (replay) finale.repeat();
    memo = {
      level,
      index,
      pos: camera.position.clone(),
      q: camera.quaternion.clone(),
      fog: scene.fog,
      anchor:
        index === 7
          ? V(0, 0, 32)
          : index < 0
            ? player.root.position.clone()
            : site(index, 32),
    };
    open = true;
    selection = undefined;
    current = 0;
    settleAt = 0;
    go(start);
    markers.hidden = true;
    panel.hidden = false;
    stamp = -1;
    spin.identity();
    azimuth = 0;
    pan.setScalar(0);
    pins.at(-1).p.copy(memo.anchor);
    pins.at(-1).kind =
      index === 7
        ? "Inside gallery"
        : index < 0
          ? "Your location"
          : "Inside " + projects[index][0];
    bake();
  }
  function finish() {
    finale.end();
    open = false;
    showWorld(false);
    atmosphere(0);
    drag.clear();
    panel.hidden = true;
    tooltip.hidden = true;
    texts.textContent = "";
    $("flash").style.opacity = 0;
    onReturn();
    if (selection !== undefined) onSelect(selection);
  }
  const gap = () => {
    let [a, b] = drag.values();
    return a.distanceTo(b);
  };
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (!open) return;
      e.preventDefault();
      zoomBy(
        T.MathUtils.clamp(
          e.deltaY * (e.deltaMode ? 0.045 : 0.0031),
          -0.59,
          0.59,
        ),
      );
    },
    { passive: false },
  );
  canvas.addEventListener("pointerdown", (e) => {
    if (!open) return;
    canvas.setPointerCapture(e.pointerId);
    drag.set(e.pointerId, new T.Vector2(e.clientX, e.clientY));
  });
  canvas.addEventListener("contextmenu", (e) => {
    if (open) e.preventDefault();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!open) return;
    hover.set(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    );
    const a = drag.get(e.pointerId);
    if (!a) return;
    const x = e.clientX - a.x,
      y = e.clientY - a.y,
      dist = drag.size === 2 ? gap() : 0;
    a.set(e.clientX, e.clientY);
    if (dist) {
      zoomBy(Math.log(dist / Math.max(1, gap())) * 1.58);
      if (current < 2.35)
        pan
          .add(
            V(-x, 0, -y)
              .multiplyScalar(0.0545 * current)
              .applyAxisAngle(up, azimuth),
          )
          .clampLength(0, 45);
      return;
    }
    if (current >= 2.35) {
      const rot = new T.Quaternion().setFromAxisAngle(V(0, 0, -1), x * 0.009);
      rot.multiply(new T.Quaternion().setFromAxisAngle(right, y * 0.009));
      spin.premultiply(rot).normalize();
    } else if (e.buttons === 2 || e.shiftKey) {
      pan.add(
        V(-x, 0, -y)
          .multiplyScalar(0.109 * current)
          .applyAxisAngle(up, azimuth),
      );
      pan.clampLength(0, 45);
    } else azimuth -= x * 0.008;
  });
  for (let key of ["pointerup", "pointercancel", "lostpointercapture"])
    canvas.addEventListener(key, (e) => drag.delete(e.pointerId));
  addEventListener("keydown", (e) => {
    if (!open || e.repeat || $("sheet").open) return;
    if (e.key === "+" || e.key === "=") plus.click();
    if (e.key === "-") minus.click();
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const by = e.key === "ArrowLeft" ? 0.15 : -0.15;
      if (current >= 2.35)
        spin.premultiply(new T.Quaternion().setFromAxisAngle(forward, by));
      else azimuth += by;
    }
  });
  const finale = beyond(go);
  function render(t, dt) {
    if (!open) return;
    if (settleAt && t * 1000 > settleAt) {
      if (
        (goal > 2.04 && goal < 2.51) ||
        Math.abs(goal - Math.round(goal)) < 0.23
      )
        go(Math.round(goal));
      settleAt = 0;
    }
    const delta = goal - current;
    current = reduced.matches
      ? goal
      : current +
        Math.sign(delta) *
          Math.min(
            Math.abs(delta),
            dt * Math.min(1.29, 0.23 + Math.abs(delta) * 3.7),
          );
    if (current === 0 && goal === 0) {
      finish();
      renderer.render(scene, camera);
      return;
    }
    const ending = finale.update(t, current, goal);
    atmosphere(current);
    const a = innerWidth / innerHeight,
      mobile = a < 0.88,
      at = Math.round(current),
      city = ease((current - 2.04) / 0.47);
    panel.dataset.level = String(at);
    $("altitude").lastElementChild.textContent = [
      "Player",
      "Aerial view",
      "Island map",
      "Planet view",
      "Outer space",
    ][at];
    Array.from(levels.children).forEach((el, i) =>
      el.classList.toggle("current", i + 1 === at),
    );
    const phase = ease(current),
      full = ease(current - 1),
      planet = ease((current - 2.04) / 0.96),
      deep = ease(current - 3);
    skycam.fov = T.MathUtils.lerp(camera.fov, 55, phase);
    const target = memo.anchor
      .clone()
      .multiplyScalar(1 - full)
      .addScaledVector(pan, phase * (1 - city));
    const worldHeight = 177 / Math.min(1, a * 0.99);
    const height = T.MathUtils.lerp(
      T.MathUtils.lerp(
        T.MathUtils.lerp(40, worldHeight, full),
        Math.max(worldHeight * 1.43, 249 / Math.min(1, a)),
        planet,
      ),
      Math.max(700, 474 / a) + (ending?.progress || 0) * Math.max(390, 303 / a),
      deep,
    );
    const startHeading = Math.atan2(
      memo.pos.x - memo.anchor.x,
      memo.pos.z - memo.anchor.z,
    );
    const theta = startHeading * (1 - full) + azimuth * (1 - city);
    const offset = V(0, height, 17 * (1 - full) + 0.008).applyAxisAngle(
      up,
      theta,
    );
    skycam.up.set(0, 0, -1).applyAxisAngle(up, theta);
    skycam.position.copy(target).add(offset);
    skycam.lookAt(target);
    const dest = skycam.quaternion.clone();
    skycam.position.lerp(memo.pos, 1 - phase);
    skycam.quaternion.slerpQuaternions(memo.q, dest, phase);
    skycam.aspect = a;
    // Tighten depth precision above the flat paths and multiple concentric tracks.
    skycam.near = 0.012 + phase * Math.min(45, height * 0.24);
    skycam.updateProjectionMatrix();
    const normal = scene.fog;
    if (city < 1) {
      const interior = memo.index >= 0;
      showWorld(!interior || current > 0.53);
      if (interior)
        $("flash").style.opacity =
          ease((current - 0.24) / 0.27) * (1 - ease((current - 0.56) / 0.32));
      if (scene.fog === null && current < 2)
        scene.fog = new T.FogExp2(0xf9baa0, 0.009 * (1 - full));
      hub.animate(t, 1, -1, 0, current);
      if (city > 0) {
        const w = Math.min(1400, innerWidth);
        if (reducedRT.width !== w || reducedRT.height !== Math.ceil(w / a))
          reducedRT.setSize(w, Math.ceil(w / a));
        renderer.setRenderTarget(reducedRT);
      }
      renderer.render(scene, skycam);
      renderer.setRenderTarget(null);
      scene.fog = normal;
    }
    markers.hidden = current < 1.25 || current > 2.3;
    if (!markers.hidden) {
      for (const { p, el } of pins) {
        const v = p
          .clone()
          .add(V(0, 5, 0))
          .project(skycam);
        el.hidden = Math.abs(v.x) > 0.97 || Math.abs(v.y) > 0.87;
        el.style.left = (1 + v.x) * 50 + "%";
        el.style.top = (1 - v.y) * 50 + "%";
      }
    }
    tooltip.hidden = true;
    if (city > 0) {
      skycam.setViewOffset(
        innerWidth,
        innerHeight,
        mobile
          ? 0
          : -deep *
              innerWidth *
              (0.179 + (ending?.progress || 0) * 0.033 + hover.x * 0.003),
        mobile
          ? deep * innerHeight * (0.189 + (ending?.progress || 0) * 0.108)
          : -deep * innerHeight * (ending?.progress || 0) * 0.102,
        innerWidth,
        innerHeight,
      );
      orb.playerWorld.quaternion
        .identity()
        .slerp(spin, ease((current - 2.26) / 0.57));
      if (ending && !reduced.matches)
        orb.playerWorld.rotateZ(0.24 * Math.sin(ending.sec * 0.11) * deep);
      orb.animate(reduced.matches ? 0 : t, current);
      renderer.render(orb.space, skycam);
      if (city < 1) {
        renderer.autoClear = false;
        blend.opacity = 1 - city;
        renderer.render(mapLayer, composite);
        renderer.autoClear = true;
      }
      ray.setFromCamera(hover, skycam);
      if (current > 3.32 && ray.intersectObjects(orb.worlds).length) {
        tooltip.hidden = false;
        tooltip.style.left =
          Math.min(innerWidth - 163, innerWidth * (hover.x + 1) * 0.5 + 9) +
          "px";
        tooltip.style.top =
          Math.max(10, innerHeight * (1 - hover.y) * 0.5 - 30) + "px";
      }
      skycam.clearViewOffset();
    }
    finale.draw(renderer, ending, t, hover);
  }
  return { enter, render, leave: () => go(0) };
}
