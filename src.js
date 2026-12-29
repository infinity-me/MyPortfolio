import "./style.css";
import { seen, remember, emit, on, earned, profile, discover } from "./records";
import { collection, notifications } from "./collection";
import "./adventure.css";

import { companion } from "./companion";
import { life } from "./life";
let town, daylight;
import { site, shifts } from "./districts";
import * as T from "three";
import { tribute } from "./master";
import { studioActions } from "./studioActions";
import { studio } from "./studio";
import { actor } from "./actor";
import { V, pi, ease, group, rand } from "./shapes";
import { plaza, angle, radial } from "./plaza";
import { projects } from "./projects";
import { roads } from "./portals";
import { controller } from "./movement";
import { campusAngle, campusPoint } from "./landmarks";
import { realms, showPanel } from "./exhibits";
import { fx, audio, music } from "./sound";
import { story } from "./story";
import { pioneers } from "./monument";
import { worldLight } from "./worldLight";
import { contact, quick, inspect } from "./portfolio";
import { display } from "./portfolio";
import { gallery, journey } from "./gallery";
import "./experience.css";

const $ = (id) => document.getElementById(id);
const renderer = new T.WebGLRenderer({
  canvas: $("world"),
  antialias: true,
  powerPreference: "high-performance",
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const camera = new T.PerspectiveCamera(44, 1, 0.012, 420),
  scene = new T.Scene();
const medalsUI = notifications();
scene.background = new T.Color(0x171426);
let pixelScale = 1,
  sampleStart = 0,
  samples = 0;
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      innerWidth < 680 ? 1.45 : 1.6,
      Math.sqrt(2450000 / (innerWidth * innerHeight)),
    ) * pixelScale,
  );
  renderer.setSize(innerWidth, innerHeight);
}
resize();
addEventListener("resize", resize);
const office = studio(scene),
  mouse = new T.Vector2(),
  player = actor(scene);
player.root.visible = false;
addEventListener("pointermove", (e) =>
  mouse.set(e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight),
);
let dimension,
  mode = "studio",
  start = 0,
  last = 0,
  hub,
  level,
  index = -1,
  nearest = null,
  door = 0,
  threshold,
  from,
  transform,
  preparing = false,
  portraitShot;
const dimensions = [],
  location = $("location"),
  action = $("action"),
  map = $("map"),
  panel = $("panel");
const sheet = $("sheet");
const playing = () =>
  mode === "play" && !map.open && !panel.open && !sheet.open;
const walk = controller(camera, player, $("world"), playing);
function hall() {
  director.reset();
  audio(true);
  arrive(7);
}
function campus() {
  arrive(-1, 8, 31.72);
  fx("ping");
}
$("campus").onclick = campus;
function showQuick() {
  quick(seen, hall);
}
const friend = companion({
  office,
  scene,
  player,
  cam: camera,
  walk,
  world: () => ({ level, hub, nearest }),
  mode: () => mode,
  town: () => town,
  enter: () => skip(),
  quick: showQuick,
});
let finalePending = false,
  tributeShow;
on("master", () => {
  finalePending = true;
});
on("reset", () => {
  finalePending = false;
  tributeShow?.animate(0, false);
});
const director = story(office, camera, mouse, {
  enabled: () => mode === "studio",
  film: begin,
  skip,
  showQuick,
  hall,
});
const studioPlayer = studioActions({
  office,
  director,
  cam: camera,
  renderer,
  setMode,
  ready: () => mode === "studio",
  preview: () => (dimensions[7] ??= gallery()),
  enter: (i) => {
    arrive(-1, i, 31.15);
    interact();
  },
  arrive,
});
on("roomChoice", (key) => {
  if (mode !== "studio") return;
  if (key === "robot") {
    friend.robot.userData.click();
    return;
  }
  director.env.loft
    .getObjectByProperty("name", "shortcut_" + key)
    ?.userData.click();
});
on("quickWorld", (i) => {
  if (mode === "studio") {
    director.reset();
    audio(true);
    arrive(-1, i, 31.15);
    interact();
  }
});
$("quick").onclick = showQuick;
on("journal", showQuick);
on("collection", collection);
on("replay", () => {
  if (mode === "studio") skip();
  openAtlas(4, true);
});
$("journal").onclick = () => {
  map.close();
  showQuick();
};
$("contact").onclick = contact;
$("hall").onclick = hall;
for (const dialog of [sheet, panel, map])
  dialog.addEventListener("beforetoggle", (e) => {
    if (e.newState === "open") {
      walk.controls.enabled = false;
      walk.reset();
    }
  });
function setMode(value) {
  mode = document.body.dataset.mode = value;
  canvasCursor();
  start = performance.now() / 1000;
  walk.controls.enabled = playing();
  nearest = null;
  action.textContent = "";
  if (document.activeElement instanceof HTMLButtonElement)
    document.activeElement.blur();
}
function canvasCursor() {
  $("world").style.cursor = "";
}
function prepare() {
  if (hub) return;
  hub = plaza();
  daylight = worldLight(renderer, hub, player.root);
  town = life({
    hub,
    v: player,
    cam: camera,
    walk,
    setMode,
    renderer,
    getMode: () => mode,
    contact,
  });
  tributeShow = tribute({
    cam: camera,
    walk,
    player,
    hub,
    finish: () => arrive(),
  });
  hub.root.visible = false;
}
// Cached interiors stay off the scene graph while the visitor is elsewhere.
function detachLevel() {
  if (!level) return;
  if (level === hub) daylight.leave(scene);
  level.root.visible = false;
  level.root.removeFromParent();
}
function load(i) {
  town?.stopRoute();
  prepare();
  detachLevel();
  index = i;
  music(i);
  if (i >= 0 && !dimensions[i]) {
    dimensions[i] = i === 7 ? gallery() : dimension(i);
  }
  level = i < 0 ? hub : dimensions[i];
  scene.add(level.root);
  if (level === hub) daylight.enter(scene);
  office.room.removeFromParent();
  level.root.visible = true;
  office.room.visible = false;
  player.root.visible = true;
  scene.fog = new T.FogExp2(
    i === 7 ? 0x242236 : i >= 4 ? 0x5c5884 : 0xf9baa0,
    i >= 4 ? 0.013 : 0.009,
  );
  $("back").hidden = i < 0;
}
function arrive(i = -1, route = -1, dist = 29) {
  if (map.open) map.close();
  if (panel.open) panel.close();
  if (transform) {
    transform.removeFromParent();
    transform = null;
    shards = [];
  }
  $("flash").style.opacity = 0;
  load(i);
  if (i === 7) walk.spawn(V(0, 0, 5.65), 0, 7.2);
  else if (i !== -1) walk.spawn(V(0, 0, 9.65), 0, 7.58);
  else if (route === 8) walk.spawn(campusPoint(dist), campusAngle, 9.1);
  else if (route >= 0) walk.spawn(site(route, dist), angle(route), 9.1);
  else walk.spawn(V(0, 0, 11.26), 0, 9.1);
  setMode("play");
  if (i >= 0 && i < 7) {
    discover("worlds", i);
    if (profile.preference.friend) discover("together", i);
  }
  updateHud();
}
let lastKey = 0,
  clicked = false;
function begin() {
  if (mode !== "studio") return;
  audio(true);
  prepare();
  setMode("film");
  director.env.loft.visible = true;
  lastKey = 0;
  clicked = false;
}
function skip() {
  director.reset();
  audio(true);
  arrive();
}
$("skip").onclick = $("explore").onclick = skip;
$("enter").onclick = director.begin;
$("orbitSound").onclick = $("sound").onclick = () => audio();
$("home").onclick = () => {
  if (mode === "studio") {
    director.reset();
    return;
  }
  walk.reset();
  detachLevel();
  scene.add(office.room);
  scene.fog = null;
  player.root.visible = false;
  office.room.visible = true;
  director.env.loft.visible = true;
  director.reset();
  setMode("studio");
  music(-1);
};
$("back").onclick = () => (index === 7 ? arrive() : arrive(-1, index, 30));
function openMap() {
  walk.reset();
  walk.controls.enabled = false;
  map.showModal();
  const trail = $("nearby");
  trail.hidden = index !== -1;
  trail.replaceChildren();
  if (index === -1) {
    const opts = [...town.actions].sort(
      (a, b) =>
        player.root.position.distanceTo(a.p) -
        player.root.position.distanceTo(b.p),
    );
    const choices = [
      opts.find((o) => o.kind === "bench"),
      ...opts.filter((o) => o.kind === "fruit" || o.kind === "animal"),
      opts.find((o) => o.kind === "station"),
      opts.find((o) => o.kind === "sun"),
    ];
    const list = document.createElement("select");
    list.setAttribute("aria-label", "Walk to an activity");
    for (const o of choices) list.add(new Option(o.label));
    const button = document.createElement("button");
    button.textContent = "Walk & interact";
    button.onclick = () => {
      map.close();
      town.choose(choices[list.selectedIndex]);
    };
    trail.append(list, button);
    if (profile.pocket.length) {
      const pocket = document.createElement("button");
      pocket.textContent = "Fruit bag";
      pocket.onclick = () => {
        map.close();
        town.pocket();
      };
      trail.append(pocket);
    }
  }
  const local = $("local");
  local.replaceChildren();
  if (index >= 0) {
    const title = document.createElement("small");
    title.textContent =
      "Walk to · " + (index === 7 ? "Gallery" : realms[index]);
    local.append(title);
    for (const target of level.targets.filter((o) =>
      ["certificate", "exhibit", "timeline", "studioReturn"].includes(o.kind),
    )) {
      const choice = document.createElement("button");
      choice.textContent =
        (seen.has(index + "-" + target.n) ? "✓  " : "") + target.label + " →";
      choice.onclick = () => {
        map.close();
        approach(target);
      };
      local.append(choice);
    }
  }
  $("overview").textContent = walk.overview
    ? "Return to player"
    : "View from above ↗";
}
function approach(target) {
  if (walk.overview) walk.follow();
  if (target.stop) {
    walk.walkTo(level, target.stop, target.yaw);
    return;
  }
  const v = target.p.clone().setLength(target.p.length() - 4);
  walk.walkTo(level, v, Math.atan2(-v.x, -v.z));
}
$("mapButton").onclick = openMap;
let universe,
  waiting = false;
async function openAtlas(start = 1, replay = false) {
  if (mode !== "play" || waiting) return;
  waiting = true;
  if (map.open) map.close();
  walk.reset();
  walk.controls.enabled = false;
  try {
    const { atlas } = await import("./universe");
    if (mode !== "play") return;
    universe ??= atlas({
      renderer,
      scene,
      camera,
      hub,
      player,
      onReturn() {
        if (index >= 0) hub.root.removeFromParent();
        setMode("play");
        updateHud();
      },
      onSelect(i) {
        if (i === 7) hall();
        else if (i === 8) campus();
        else arrive(-1, i, 31.15);
      },
    });
    if (index >= 0) scene.add(hub.root);
    setMode("atlas");
    universe.enter(level, index, start, replay);
  } catch (error) {
    console.error(error);
    if (index >= 0) hub.root.removeFromParent();
    $("atlas").hidden = true;
    setMode("play");
    openMap();
    $("mapSpace").textContent = "Retry Universe View ↗";
  } finally {
    waiting = false;
  }
}
$("mapSpace").onclick = $("universe").onclick = () => openAtlas();
$("routes").innerHTML = ["Central plaza", ...projects.map((p) => p[0])]
  .map(
    (s, j) =>
      "<div><button>" +
      s +
      "<span>" +
      (j ? roads[j - 1] : "Four pioneers") +
      " →</span></button>" +
      (j
        ? '<a href="' +
          projects[j - 1][4] +
          '" target="_blank" rel="noopener" aria-label="Visit ' +
          s +
          ' in a new tab" title="Visit ' +
          s +
          '">↗</a>'
        : "") +
      "</div>",
  )
  .join("");
Array.from($("routes").querySelectorAll("button")).forEach(
  (o, j) =>
    (o.onclick = () => {
      arrive(-1, j - 1, j === 0 ? 11 : 31.15);
      fx("ping");
    }),
);
$("overview").onclick = () => {
  if (index === 7) return openAtlas(2);
  map.close();
  if (walk.overview) walk.follow();
  else walk.aerial();
};
for (const dialog of [map, panel, sheet]) {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.addEventListener("close", () => {
    if (portraitShot && dialog === panel) {
      camera.position.copy(portraitShot.pos);
      camera.quaternion.copy(portraitShot.rotation);
      camera.zoom = portraitShot.zoom;
      camera.clearViewOffset();
      portraitShot = null;
      panel.classList.remove("profile");
      player.root.visible = mode === "play";
    }
    walk.controls.enabled = playing();
    document.activeElement?.blur();
  });
  dialog.onclick = (e) => {
    if (e.target === dialog) {
      const b = dialog.getBoundingClientRect();
      if (
        e.clientX < b.left ||
        e.clientX > b.right ||
        e.clientY < b.top ||
        e.clientY > b.bottom
      )
        dialog.close();
    }
  };
}
function updateHud() {
  const p = player.root.position;
  nearest = level.targets.find(
    (o) => Math.hypot(o.p.x - p.x, o.p.z - p.z) < o.range,
  );
  if (index === 7) {
    const door = level.targets.find((o) => o.kind === "studioReturn");
    if (
      door.p.distanceTo(p) < door.range &&
      (!nearest || door.p.distanceTo(p) < nearest.p.distanceTo(p))
    )
      nearest = door;
  }
  let label = "Central plaza",
    chapter = "02   /   AMANVERSE";
  if (index === 7) {
    label = "Hall of Achievements";
    chapter =
      level.targets.filter(
        (o) => o.kind === "certificate" && seen.has("7-" + o.n),
      ).length + " / 6 inspected";
  } else if (index >= 0) {
    label = realms[index];
    chapter =
      projects[index][0] +
      " · " +
      [0, 1, 2].filter((n) => seen.has(index + "-" + n)).length +
      " / 3 explored";
  } else if (nearest?.kind === "campus") {
    label = "UIET · CSJMU";
    chapter = "Education";
  } else if (nearest?.kind === "gallery") {
    label = "Museum district";
    chapter = "Achievements";
  } else if (Math.hypot(p.x, p.z) > 11.5) {
    const street = projects.findIndex(
      (_, i) => radial(angle(i), 1).dot(p) > Math.hypot(p.x, p.z) * 0.962,
    );
    if (street !== -1) {
      label = roads[street] + " Road";
      chapter = "TO   /   " + projects[street][0];
    } else label = "Island gardens";
  }
  if (nearest?.kind === "door") discover("district", nearest.i);
  const text = walk.overview
    ? "Back to player"
    : nearest
      ? "E  ·  " + nearest.label
      : index === 7
        ? "E  ·  Gallery guide"
        : index >= 0
          ? "E  ·  Project details"
          : "";
  if (action.textContent !== text) action.textContent = text;
  if (location.firstElementChild.textContent !== chapter)
    location.firstElementChild.textContent = chapter;
  if (location.lastElementChild.textContent !== label)
    location.lastElementChild.textContent = label;
}
function interact() {
  if (!playing()) return;
  if (walk.overview) {
    walk.follow();
    return;
  }
  if (!nearest && index < 0) return;
  walk.reset();
  if (index === -1 && town.actions.includes(nearest)) {
    town.choose(nearest);
    return;
  }
  if (nearest?.kind === "exit") {
    $("back").click();
    return;
  }
  if (nearest?.kind === "gallery") {
    hall();
    return;
  }
  if (index === 7) {
    if (nearest?.kind === "studioReturn") return $("home").onclick();
    if (nearest?.kind === "timeline") {
      const i = nearest.n - 6,
        [title, sub, copy, cert] = journey[i];
      remember("7-" + nearest.n);
      discover("timeline", i);
      display(
        "quick",
        title,
        "<small>" +
          sub +
          "</small><p>" +
          copy +
          "</p>" +
          (cert === undefined
            ? '<img src="/portrait.jpeg" alt="Maurya Aman Satyendra" style="max-height:28vh">'
            : '<button id="seeRecord">See certificate ↗</button>'),
      );
      if (cert !== undefined) $("seeRecord").onclick = () => inspect(cert);
      return;
    }
    if (nearest) {
      remember("7-" + nearest.n);
      inspect(nearest.n);
    } else openMap();
    return;
  }
  if (nearest?.kind === "door") {
    door = nearest.i;
    from = player.root.position.clone();
    threshold = site(door, 34.62);
    setMode("portal");
    if (!dimension)
      import("./dimensions")
        .then((mod) => {
          dimension = mod.dimension;
        })
        .catch(() => {
          portalStart = null;
          arrive(-1, door, 31.15);
          $("action").textContent = "Couldn’t load project · Retry";
        });
    fx("open");
    fx("portal");
    return;
  }
  if (nearest?.kind === "exhibit") {
    remember(index + "-" + nearest.n);
    nearest.marker.visible = true;
  }
  if (nearest?.kind === "about") {
    portraitShot = {
      pos: camera.position.clone(),
      rotation: camera.quaternion.clone(),
      zoom: camera.zoom,
      offset: new T.Vector2(),
      angle: 0,
      orbit: false,
      view: null,
    };
    panel.classList.add("profile");
  }
  walk.controls.enabled = false;
  fx("ping");
  showPanel(nearest || { kind: "info" }, index);
  if (portraitShot) {
    player.root.visible = false;
    const tools = document.createElement("div");
    tools.className = "portraitTools";
    const title = panel.querySelector("h2");
    title.after(tools);
    for (const view of [...pioneers, null, "360°"]) {
      const btn = document.createElement("button");
      const orbit = view === "360°";
      btn.textContent = orbit
        ? view
        : view
          ? view.name.split(" ").at(-1)
          : "All four";
      btn.onclick = () => {
        portraitShot.orbit = orbit;
        portraitShot.view = orbit ? null : view;
        title.textContent = view?.name || "Four pioneers";
        $("pioneerInfo").textContent =
          view?.text ||
          "Select a name to inspect the sculpture and discover the object it holds.";
        for (const b of tools.children)
          b.setAttribute("aria-pressed", String(b === btn));
      };
      tools.append(btn);
    }
    tools.children[pioneers.length].click();
  }
}
action.onclick = interact;
addEventListener("keydown", (e) => {
  if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
  if (sheet.open) return;
  if (
    e.code === "KeyR" &&
    (playing() ||
      (mode === "studio" && !document.body.classList.contains("telling")))
  ) {
    friend.ask();
    return;
  }
  if (mode === "master" && e.key === "Escape") return tributeShow.end();
  if (mode === "activity") {
    if (e.key === "Escape") town.cancel();
    return;
  }
  if (mode === "atlas" && (e.code === "KeyV" || e.key === "Escape")) {
    universe.leave();
    return;
  }
  if (map.open || panel.open || sheet.open) {
    if (map.open && e.code === "KeyM") map.close();
    return;
  }
  if (e.key === "Enter" && document.activeElement.matches("button,a")) return;
  if (
    mode === "studio" &&
    document.body.classList.contains("telling") &&
    (e.key === "Escape" || e.key === "Enter")
  )
    skip();
  else if (mode === "studio" && e.key === "Enter") director.begin();
  else if (mode === "film" && (e.key === "Escape" || e.key === "Enter")) skip();
  else if (playing()) {
    if (e.code === "KeyV") openAtlas();
    if (e.code === "KeyM") openMap();
    if (e.code === "KeyE" || e.key === "Enter") interact();
    if (e.key === "Escape") {
      if (town.guiding || walk.travelling) {
        town.cancel();
        return;
      }
      if (walk.overview) walk.follow();
      else if (index >= 0) $("back").click();
      else openMap();
    }
  }
});
let down;
$("world").addEventListener(
  "pointerdown",
  (e) => (down = [e.clientX, e.clientY]),
);
$("world").addEventListener("pointerup", (e) => {
  if (
    !playing() ||
    !down ||
    Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6
  )
    return;
  const ray = new T.Raycaster();
  ray.setFromCamera(
    new T.Vector2(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    ),
    camera,
  );
  if (friend.hit(ray)) return;
  if (index === -1 && town.hit(ray)) return;
  if (index >= 0) {
    for (const target of level.targets.filter((o) =>
      ["certificate", "exhibit", "timeline", "studioReturn"].includes(o.kind),
    )) {
      const { x, z } = target.p;
      if (
        ray.ray.intersectsBox(
          new T.Box3(V(x - 2, 0, z - 2), V(x + 2, 4.55, z + 2)),
        )
      ) {
        if (nearest === target) interact();
        else approach(target);
        return;
      }
    }
  }
  if (index === -1) {
    if (
      !walk.overview &&
      ray.ray.intersectsBox(
        new T.Box3(V(-3.86, 0.38, -1.1), V(3.86, 6.55, 1.65)),
      )
    ) {
      if (nearest?.kind === "about") interact();
      else walk.walkTo(level, V(0, 0, 6), 0);
      return;
    }
    for (const [kind, a, d] of [
      ["gallery", pi, 31.5],
      ["campus", campusAngle, 31.72],
    ]) {
      const local = ray.ray
        .clone()
        .applyMatrix4(new T.Matrix4().makeRotationY(-a));
      if (local.intersectsBox(new T.Box3(V(-6.5, 0, -44), V(6.5, 9, -34)))) {
        if (nearest?.kind === kind) interact();
        else {
          if (walk.overview) walk.follow();
          walk.walkTo(level, radial(a, d), a);
        }
        return;
      }
    }
    for (let i = 0; i < 7; i++) {
      const local = ray.ray
        .clone()
        .applyMatrix4(new T.Matrix4().makeRotationY(-angle(i)));
      if (
        local.intersectsBox(
          new T.Box3(
            V(-6.5, 0, -45 - shifts[i]),
            V(6.5, 8, -35.25 - shifts[i]),
          ),
        )
      ) {
        if (nearest?.kind === "door" && nearest.i === i) interact();
        else {
          if (walk.overview) walk.follow();
          walk.walkTo(level, site(i, 31.36), angle(i));
        }
        return;
      }
    }
  }
  const goal = ray.ray.intersectPlane(new T.Plane(V(0, 1, 0), 0), V());
  if (!goal || goal.length() > level.limit) return;
  if (goal.length() < 4.4 && index < 0) {
    if (nearest?.kind === "about") interact();
    else {
      if (walk.overview) walk.follow();
      walk.walkTo(level, V(0, 0, 6), 0);
    }
    return;
  }
  if (walk.overview) walk.follow();
  walk.walkTo(level, goal);
});
// Break the desk, window and furniture apart in world space as the same visitor rises into the plaza.
let shards = [];
function unfold(t) {
  load(-1);
  player.root.position.set(0, 0, 11.26);
  player.root.rotation.y = pi;
  player.seated(t);
  transform = group(scene, 0, 0, 11.26);
  transform.rotation.y = pi;
  shards = [];
  const r = rand(888);
  office.room.updateWorldMatrix(true, true);
  director.env.loft.visible = false;
  office.visitor.root.visible = false;
  friend.robot.visible = false;
  office.room.visible = true;
  office.room.traverseVisible((o) => {
    if (!o.isMesh || o.scale.length() > 4) return;
    const part = o.clone(false);
    transform.add(part);
    o.matrixWorld.decompose(part.position, part.quaternion, part.scale);
    part.castShadow = false;
    const dir = part.position.x < 0 ? -1 : 1;
    shards.push({
      part,
      base: part.position.clone(),
      size: part.scale.clone(),
      offset: V(dir * (2 + r() * 6), r() * 8 + 2, r() * 9 - 1),
      delay: r() * 0.28,
    });
  });
  office.room.visible = false;
  office.visitor.root.visible = true;
}
function film(t, sec, dt) {
  if (sec < 4.72) {
    const { n, press, load } = office.draw(
      t,
      sec,
      camera,
      camera.aspect < 0.8,
      mouse,
    );
    if (n > lastKey) {
      lastKey = n;
      fx("key");
    }
    if (press > 0.24 && !clicked) {
      clicked = true;
      fx("enter");
      fx("portal");
    }
    $("flash").style.opacity = ease((load - 0.59) / 0.38);
  } else {
    if (!transform) unfold(t);
    const u = sec - 4.72,
      k = ease(u / 2.86);
    $("flash").style.opacity = 1 - ease(u / 0.41);
    for (const { part, base, size, offset, delay } of shards) {
      let v = ease((u - delay) / 1.57);
      part.position.copy(base).addScaledVector(offset, v);
      part.scale.copy(size).multiplyScalar((1 - v) ** 1.6);
      part.rotateX(v * dt * 3);
      part.rotateZ(v * dt * 4);
    }
    if (u > 0.39) player.update(dt * 0.26, t);
    else player.seated(t);
    hub.animate(t, u / 2.32);
    camera.position.copy(V(-1.52, 1.62, 12.64)).lerp(V(0, 3.059, 20.36), k);
    camera.position.y += Math.sin(pi * k) * 2.4;
    camera.lookAt(0, 1.14 + 0.9 * k + Math.sin(pi * k), 10.9);
    camera.fov = 44 + k * 11;
    camera.updateProjectionMatrix();
    if (u > 2.89) arrive();
  }
}
let portalStart, portalAim;
function portal(t, sec, dt) {
  if (!portalStart) {
    portalStart = camera.position.clone();
    portalAim = walk.controls.target.clone();
  }
  const a = angle(door),
    turn = ease(sec / 0.77),
    pull = ease((sec - 1.82) / 1.15);
  player.root.position
    .copy(from)
    .lerp(threshold, turn)
    .lerp(site(door, 36.87), pull);
  player.root.rotation.y = a + pi;
  player.update(
    dt,
    t,
    turn < 1 ? 3 : pull > 0 ? 2 : 0,
    false,
    sec > 0.65 && sec < 1.85 ? (sec - 0.65) / 1.2 : 0,
  );
  hub.animate(t, 1, door, Math.max(0, sec - 0.46));
  camera.position
    .copy(portalStart)
    .lerp(site(door, 27.7 + pull * 7.5).add(V(0, 2.44 - pull * 0.8, 0)), turn);
  camera.lookAt(
    portalAim.clone().lerp(site(door, 36).add(V(0, 1.91, 0)), turn),
  );
  $("flash").style.opacity = ease((sec - 2.49) / 0.64);
  if (sec > 3.17 && dimension) {
    portalStart = null;
    arrive(door);
    $("flash").style.opacity = 1;
  }
}
function run(now) {
  const t = now / 1000,
    dt = Math.min(0.075, Math.max(0, t - last)),
    sec = t - start;
  last = t;
  if (
    finalePending &&
    earned("master") &&
    !document.querySelector("dialog[open]") &&
    (playing() || mode === "studio")
  ) {
    finalePending = false;
    director.reset();
    arrive();
    setMode("master");
    fx("star");
  }
  if (mode === "master") {
    hub.animate(t);
    friend.robot.visible = false;
    player.update(dt, t);
    if (scene.fog) scene.fog.density = 0.009 - 0.007 * ease((t - start) / 7);
    tributeShow.animate(t, true, t - start);
    daylight.render(scene, camera, t, pixelScale);
    return;
  }
  if (mode === "atlas") {
    friend.robot.visible = false;
    universe.render(t, dt);
    return;
  }
  if (mode === "activity") {
    town.animate(t, dt);
    hub.animate(t);
    if (town.mini?.draw?.(dt, t)) return;
  } else if (mode === "storyAction") studioPlayer.update(t, dt);
  else if (mode === "studio") director.update(t, dt);
  else if (mode === "film") film(t, sec, dt);
  else if (mode === "portal") portal(t, sec, dt);
  else if (mode === "play") {
    if (playing()) {
      walk.move(dt, t, level);
      if (index < 0 && mode === "play") town.animate(t, dt);
      updateHud();
    }
    if (portraitShot) {
      const narrow = camera.aspect <= 1;
      const shot = portraitShot;
      const opt = shot.view;
      const tan = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
      const aim = opt ? V(opt.x, 1.48 + opt.scale * 1.39, opt.z) : V(0, 3.4, 0);
      const alpha = 1 - Math.exp(-dt * 8);
      // Keep the camera inside the ring of trees. Shift the lens to make
      // room for the panel without looking across neighbouring nameplates.
      const halfHeight = opt
        ? Math.max(narrow ? 3.65 : 2.26, 1.5 / camera.aspect)
        : Math.max(narrow ? 7.5 : 4.65, (narrow ? 4.9 : 9.95) / camera.aspect);
      const distance = Math.min(12.25, halfHeight / tan);
      camera.zoom = T.MathUtils.lerp(
        camera.zoom,
        (distance * tan) / halfHeight,
        alpha,
      );
      shot.offset.x = T.MathUtils.lerp(
        shot.offset.x,
        narrow ? 0 : Math.min(0.225, 0.36 / camera.aspect),
        alpha,
      );
      shot.offset.y = T.MathUtils.lerp(
        shot.offset.y,
        narrow ? 0.235 : 0,
        alpha,
      );
      camera.setViewOffset(
        innerWidth,
        innerHeight,
        shot.offset.x * innerWidth,
        shot.offset.y * innerHeight,
        innerWidth,
        innerHeight,
      );
      if (shot.orbit)
        shot.angle = ((shot.angle + dt * 0.32 + pi) % (2 * pi)) - pi;
      else shot.angle *= 1 - alpha;
      const eye = aim
        .clone()
        .add(
          V(
            distance * Math.sin(shot.angle),
            opt ? 0.25 : 1.4,
            distance * Math.cos(shot.angle),
          ),
        );
      camera.position.lerp(eye, alpha);
      const end = new T.Quaternion().setFromRotationMatrix(
        new T.Matrix4().lookAt(eye, aim, V(0, 1, 0)),
      );
      camera.quaternion.slerp(end, alpha);
    }
    if (scene.fog)
      scene.fog.density = walk.overview ? 0.003 : index >= 4 ? 0.013 : 0.009;
    level.animate(t);
    $("flash").style.opacity =
      sec < 0.4 ? Math.max(0, Number($("flash").style.opacity) - dt * 3) : 0;
  }
  if (index === -1 && level && earned("master")) tributeShow.animate(t, false);
  friend.update(t, dt, sec);
  if (level === hub && hub?.root.visible)
    daylight.render(scene, camera, t, pixelScale);
  else renderer.render(scene, camera);
  if (mode === "storyAction") studioPlayer.draw(t);
  if (!preparing) {
    preparing = true;
    setTimeout(prepare, 400);
  }
}
function frame(now) {
  if (!document.hidden) {
    samples++;
    if (sampleStart && now - sampleStart > 2400) {
      const fps = (samples * 1000) / (now - sampleStart),
        prev = pixelScale;
      if (fps < 25) pixelScale = Math.max(0.72, pixelScale - 0.09);
      else if (fps > 52) pixelScale = Math.min(1, pixelScale + 0.045);
      if (prev !== pixelScale) resize();
      sampleStart = now;
      samples = 0;
    } else if (!sampleStart) sampleStart = now;
  }
  run(now);
  medalsUI(renderer, now / 1000);
}
renderer.setAnimationLoop(frame);
