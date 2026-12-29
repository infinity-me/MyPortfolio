import * as T from "three";
import {
  group,
  V,
  box,
  cyl,
  ell,
  lit,
  sign,
  pi,
  tau,
  ring,
  clamp,
  ease,
} from "./shapes";
import { bake } from "./landscape";
import {
  walkPose,
  seatedPose,
  followShot,
  bar,
  ramp,
  steer,
  $,
} from "./actions";
import { unlock, emit } from "./records";
import { fx } from "./sound";
const axis = V(0, 1, 0),
  radius = 64.11;
const at = (a, r, h = 0, x = 0) => V(x, h, r).applyAxisAngle(axis, a);
export function railway(hub) {
  const root = group(hub.root),
    train = group(root, 0, 4.11, 0),
    body = group(train, 0, 0, radius);
  const rail = 0x24283b,
    red = 0xa23b36,
    wood = 0xd28a51,
    white = lit(0xffe7ad),
    panes = new T.MeshPhongMaterial({
      color: 0x72e5ff,
      transparent: true,
      opacity: 0.091,
      depthWrite: false,
    });
  const shell = group(body),
    doors = [];
  box(shell, rail, 0, 0.077, 0, 7, 0.154, 2.66);
  box(shell, red, 0, 2.83, 0, 7.06, 0.134, 2.8);
  for (let s of [-1, 1]) {
    box(shell, red, s * 3.45, 1.39, 0, 0.11, 2.82, 2.66);
    box(shell, white, s * 1.78, 2.722, 0, 2.73, 0.072, 0.26);
    const g = group(body, s * 1.99, 0, 0);
    for (let j of [-1, 1]) {
      box(g, red, 0, 0.54, j * 1.29, 2.87, 0.8, 0.114);
      box(g, red, 0, 2.5, j * 1.29, 2.87, 0.58, 0.114);
      box(g, panes, 0, 1.55, j * 1.29, 2.83, 1.3, 0.04);
      for (let x of [-1.4, 0, 1.4])
        box(g, rail, x, 1.5, j * 1.29, 0.078, 1.94, 0.1);
    }
    for (let x of [-0.48, 0.48]) {
      box(g, 0x164452, x, 0.584, 0.795, 0.891, 0.178, 0.707, 0.07);
      box(g, 0x335668, x, 1.096, 1.121, 0.893, 1.176, 0.18, 0.061);
      cyl(g, rail, x, 0.298, 0.793, 0.103, 0.501);
    }
    cyl(g, wood, -s * 1.14, 1.4, 0, 0.044, 2.76);
    const door = group(body, s * 0.319, 1.45, -1.31);
    box(door, rail, 0, 0, 0, 0.626, 2.7, 0.085);
    box(door, lit(0x639595), 0, 0.34, -0.053, 0.486, 1.2, 0.044);
    doors.push(door);
    box(shell, rail, 0, 1.39, 1.29, 1.23, 2.79, 0.16);
  }
  sign(
    body,
    "AMANVERSE   /   CITY LINE",
    0,
    2.478,
    -1.377,
    4.59,
    0.517,
    "#ffe7ae",
    "#2e273e",
  ).rotation.y = pi;
  sign(
    body,
    "MUSEUM   •   RIVERWALK   •   UNIVERSITY   •   HILLSIDE",
    0,
    2.498,
    -1.225,
    4.39,
    0.314,
    "#ffd79c",
    "#222a41",
  );
  for (let j = 1; j <= 3; j++) {
    const g = group(train);
    g.rotation.y = -j * 0.113;
    box(g, rail, 0, 1.35, radius, 6.77, 2.63, 2.59, 0.19);
    box(g, red, 0, 2.647, radius, 6.86, 0.222, 2.76);
    for (let i = -2; i <= 2; i++)
      box(g, white, i * 1.24, 1.591, radius, 0.99, 1.01, 2.61);
    bake(g);
  }
  bake(shell);
  const stations = ["Museum", "Riverwalk", "University", "Hillside"].map(
    (name, i) => {
      const a = ((1 + i * 3) * tau) / 12,
        base = group(root);
      base.rotation.y = a;
      const ledge = group(base);
      box(ledge, 0xb0724c, 0, 4.09, 61.91, 9.1, 0.32, 1.56);
      for (let j = 0; j < 17; j++)
        box(
          ledge,
          wood,
          0,
          j * 0.25 + 0.125,
          58.62 + j * 0.151,
          2.8,
          0.25,
          0.19,
        );
      for (let s of [-1, 1]) cyl(ledge, rail, s * 3.92, 3.7, 61.5, 0.12, 7.4);
      box(ledge, rail, 0, 7.19, 61.71, 9.99, 0.34, 2.53);
      sign(
        ledge,
        name.toUpperCase(),
        0,
        6.549,
        60.93,
        6.13,
        1.05,
        "#ffd9a1",
        "#292339",
      ).rotation.y = pi;
      bake(ledge);
      const item = {
        kind: "station",
        i,
        a,
        name,
        label: "Board · " + name,
        range: 3.29,
        p: at(a, 59),
        stop: at(a, 58.51),
        yaw: a + pi,
        object: base,
      };
      hub.targets.push(item);
      return item;
    },
  );
  const viewNames = ["Passenger", "Window", "Interior", "Tracking", "Aerial"];
  // Clockwise sectors, measured from the museum. Start the caption on approach.
  const sights = [
    [
      0.29,
      "Hall of Achievements · Six original certificates",
      "The gallery holds six of Aman's certificates.",
    ],
    [
      0.86,
      "CortexHire · Recruitment intelligence",
      "CortexHire ranks candidates and conducts interviews.",
    ],
    [
      1.22,
      "Central plaza · Four pioneers",
      "Four bronze statues honor Tesla, Ramanujan, Einstein and Lovelace in the central plaza.",
    ],
    [
      1.78,
      "SKP School Suite · 15 modules",
      "The school portal connects fifteen management modules.",
    ],
    [2.48, "Riverside · Dera", "Dera helps flatmates split bills offline."],
    [
      2.91,
      "Forest trail · Lakeside wildlife",
      "Watch for ducks on the edge of the pond.",
    ],
    [
      3.36,
      "Project district · Safarnama",
      "Safarnama brings itineraries and bookings together.",
    ],
    [3.84, "University · UIET, CSJMU", "Aman studies at U I E T, Kanpur."],
    [
      4.26,
      "Commercial district · Businnex",
      "Businnex lets shops manage sales offline.",
    ],
    [
      4.65,
      "Mountain viewpoint · Golden hour",
      "The hill is a quiet spot for sunsets.",
    ],
    [
      5.21,
      "MySpace Notes · Personal productivity",
      "MySpace Notes keeps memories and calendars together.",
    ],
    [
      5.54,
      "Technology district · Seven skill roads",
      "Seven skill roads lead to seven projects.",
    ],
    [
      6.03,
      "Qyro Arena · Multiplayer quizzes",
      "Qyro Arena hosts live quiz tournaments.",
    ],
  ];
  const synth = window.speechSynthesis;
  let narration = false,
    lastSight = null,
    choosing = false,
    speaking = null;
  function silence() {
    if (speaking) synth?.cancel();
    speaking = null;
  }
  function announce(sight) {
    const audible =
      narration &&
      !speedUp &&
      $("sound").getAttribute("aria-pressed") === "true";
    if (!audible) {
      silence();
      lastSight = null;
      return;
    }
    if (lastSight === sight) return;
    lastSight = sight;
    silence();
    const line = new SpeechSynthesisUtterance(sight[2]);
    line.lang = "en-IN";
    line.volume = 0.68;
    line.rate = 1.04;
    line.onend = line.onerror = () => {
      if (speaking === line) speaking = null;
    };
    speaking = line;
    synth.speak(line);
  }
  function skip() {
    speedUp = true;
    silence();
    finishAt = Math.min(
      ...stations.map(arriveAt).filter((n) => n > theta + 0.03),
    );
  }
  let theta = 0.12,
    goal = 0,
    stop = null,
    ride = null,
    state = "loop",
    clock = 0,
    prev = 0,
    departure = 0,
    view = 0,
    speedUp = false,
    seatStart,
    origin,
    finishAt,
    caption,
    player,
    camera,
    exit;
  const ui = bar("tour");
  function change(s) {
    state = s;
    clock = 0;
  }
  function setDoors(k) {
    doors.forEach((o, j) => (o.position.x = (j ? 1 : -1) * (0.319 + k * 0.65)));
  }
  function arriveAt(dest) {
    return theta + ((dest.a - (theta % tau) + tau) % tau);
  }
  function board(item, to, v, cam, restore) {
    stop = item;
    ride = to;
    player = v;
    camera = cam;
    exit = restore;
    origin = player.root.position.clone();
    goal = arriveAt(item);
    speedUp = false;
    view = 0;
    change("wait");
    ui.show("Waiting at " + item.name, {
      Cancel: () => {
        state = "loop";
        setDoors(0);
        ui.hide();
        exit(origin, stop.yaw);
      },
    });
  }
  function menu() {
    choosing = false;
    ui.show("City tour · " + viewNames[view], {
      Camera: () => {
        view = (view + 1) % 5;
        menu();
      },
      "Next stop": () => {
        finishAt = Math.min(
          ...stations.map(arriveAt).filter((n) => n > theta + 0.03),
        );
      },
      ...(synth && window.SpeechSynthesisUtterance
        ? {
            [narration ? "Narration on" : "Narration off"]: () => {
              narration = !narration;
              if (!narration) silence();
              menu();
            },
          }
        : {}),
      Destination: () => {
        choosing = true;
        ui.show("Where to?", {
          ...Object.fromEntries(
            stations.map((s) => [
              s.name,
              () => {
                finishAt = arriveAt(s);
                if (finishAt - theta < 0.03) finishAt += tau;
                menu();
              },
            ]),
          ),
          Back: menu,
        });
      },
      "Skip tour": skip,
    });
    caption = ui.el.firstChild;
  }
  const mounted = () => ["sit", "ride", "stand"].includes(state);
  function update(t) {
    const dt = Math.min(0.11, Math.max(0, t - prev));
    prev = t;
    clock += dt;
    if (state === "loop") {
      theta += dt * 0.109;
      train.rotation.y = theta;
      return;
    }
    if (state === "wait") {
      theta = Math.min(
        goal,
        theta + dt * Math.min(0.96, 0.14 + (goal - theta) * 1.7),
      );
      player.update(dt, t);
      if (theta === goal) {
        fx("rail");
        change("open");
      }
    }
    if (state === "ride") {
      theta = Math.min(
        finishAt,
        theta +
          dt *
            (speedUp
              ? 1.43
              : Math.min(
                  0.179,
                  0.044 + clock * 0.08,
                  0.04 + (finishAt - theta) * 1.3,
                )),
      );
      const sight = sights.find(([end]) => theta % tau < end) || sights[0];
      if (!choosing) {
        const text = sight[1] + " · " + viewNames[view];
        if (caption.textContent !== text) caption.textContent = text;
      }
      announce(sight);
      if (theta >= finishAt) {
        if (theta - departure >= tau - 0.008 && !speedUp) unlock("rail");
        fx("rail");
        silence();
        lastSight = null;
        change("stand");
        ui.hide();
      }
    }
    train.rotation.y = theta;
    const seat = at(theta, radius + 0.705, 4.31, 1.49),
      aisle = at(theta, radius - 0.33, 4.27),
      platform = at(theta, 61.83, 4.27);
    const v = player,
      rootV = v.root,
      pos = rootV.position;
    const section = (p, q, a, b) => walkPose(v, t, p, q, ramp(clock, a, b));
    if (state === "open") {
      setDoors(ease(clock / 0.82));
      steer(rootV, theta, 0.14);
      if (clock > 0.82) {
        change("board");
        ui.hide();
      }
    } else if (state === "board") {
      if (clock < 2.27) section(origin, platform, 0, 2.27);
      else if (clock < 3.61) section(platform, aisle, 2.27, 3.61);
      else section(aisle, seat, 3.61, 4.84);
      if (clock >= 4.84) change("sit");
    } else if (mounted()) {
      const blend =
        state === "sit"
          ? ramp(clock, 0.44, 1.46)
          : state === "stand"
            ? 1 - ramp(clock, 0.14, 1.04)
            : 1;
      pos.copy(seat);
      pos.y += 0.012 * Math.sin(t * 19);
      steer(rootV, theta + pi, 0.22);
      seatedPose(v, t, blend);
      setDoors(1 - blend);
      if (state === "sit" && clock > 1.58) {
        departure = theta;
        finishAt = ride ? arriveAt(ride) : theta + tau;
        if (finishAt <= theta + 0.03) finishAt += tau;
        change("ride");
        emit("context", "train");
        menu();
      }
      if (state === "stand" && clock > 1.23) change("leave");
    } else if (state === "leave") {
      const ground = at(theta, 58.51);
      if (clock < 1.32) section(seat, aisle, 0, 1.32);
      else if (clock < 2.64) section(aisle, platform, 1.32, 2.64);
      else section(platform, ground, 2.64, 4.88);
      if (clock >= 4.88) {
        setDoors(0);
        change("loop");
        exit(ground, theta);
        return;
      }
    }
    const inner = state === "ride" || state === "sit" || state === "stand";
    const eye = inner
      ? [
          at(theta, 64.17, 5.69, 2.94),
          at(theta, 63.38, 5.72, 1.39),
          at(theta, 64.91, 6.4, -2.66),
          at(theta, 52.66, 9.1, 6.98),
          at(theta, 37, 39, -7.46),
        ][view]
      : at(state === "wait" ? stop.a : theta, 54, 7.71, 4.53);
    const aim = inner
      ? [
          at(theta, 64.342, 5.42, 1.344),
          at(theta, 46, 5.81, 1.33),
          at(theta, 64.67, 5.36, 1.33),
          at(theta, 64, 5.43),
          at(theta, 58, 3),
        ][view]
      : pos.clone().add(V(0, 1.19, 0));
    // Damping in world space leaves the camera behind a moving carriage.
    followShot(camera, eye, aim, state === "ride" ? 1 : 1 - Math.exp(-dt * 6));
  }
  return {
    train,
    get aboard() {
      return mounted();
    },
    stations,
    board,
    update,
    cancel() {
      if (state === "ride") choosing ? menu() : skip();
      else if (state === "wait") ui.el.lastChild.click();
    },
  };
}
