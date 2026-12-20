import * as T from "three";
import { animals, summit } from "./districts";
import { garden } from "./garden";
import {
  V,
  box,
  cyl,
  ell,
  group,
  glow,
  lit,
  sign,
  rod,
  pi,
  rand,
  clamp,
  ease,
} from "./shapes";
import {
  bar,
  $,
  ramp,
  seatedPose,
  walkPose,
  followShot,
  steer,
  reach,
  attachPhone,
} from "./actions";
import { route } from "./route";
import { railway } from "./rail";
import { bake, pine } from "./landscape";
import { unlock, discover, profile, save, emit, on } from "./records";
import { fx } from "./sound";
const fruitNames = ["Mango", "Apple", "Orange", "Guava", "Pear"],
  fruitColors = [0xffc031, 0xd43831, 0xef7524, 0x9cbe4f, 0xdceb65];
function orchard(root, x, z, i) {
  const g = group(root, x, 0, z),
    wood = 0x875238;
  cyl(g, wood, 0, 1.88, 0, 0.243, 3.76, 0.157);
  const branch = group(g, 0, 2.67, 0);
  rod(branch, wood, V(), V(0.082, -0.016, 1.29), 0.099, 0.066);
  const fruit = group(branch, 0.067, -0.162, 1.26);
  ell(fruit, fruitColors[i], 0, 0, 0, 0.103, 0.119, 0.102);
  ell(fruit, 0x5e9133, 0.044, 0.123, 0, 0.082, 0.034, 0.038).rotation.z = 0.6;
  for (let k = 0; k < 12; k++)
    ell(
      g,
      [0x539241, 0x38775a, 0x81a851][k % 3],
      Math.sin(k * 2.4) * 1.14,
      3.47 + k * 0.087,
      Math.cos(k * 2.4),
      1.12,
      0.959,
      1.03,
      true,
    );
  const leaves = Array.from({ length: 7 }, (_, j) =>
    ell(
      branch,
      0x89ba68,
      j * 0.12 - 0.36,
      -0.02,
      1.06,
      0.048,
      0.09,
      0.021,
      true,
    ),
  );
  return {
    kind: "fruit",
    object: g,
    p: V(x, 0, z),
    range: 3.25,
    stop: V(x, 0, z + 1.76),
    yaw: 0,
    branch,
    fruit,
    leaves,
    i,
    ready: 0,
    label: "Pluck Fruit · " + fruitNames[i],
  };
}
function pet(root, x, z, i) {
  const species = ["Dog", "Cat", "Rabbit", "Squirrel", "Deer", "Duck"],
    name = species[i];
  const size = [0.89, 0.62, 0.54, 0.46, 1.26, 0.63][i],
    fur = [0xb47546, 0x96929a, 0xfff3da, 0xd07339, 0xb18152, 0xfff2ba][i];
  const g = group(root, x, 0, z),
    body = group(g, 0, 0.43, 0),
    head = group(body, 0, 0.219, 0.412),
    tail = group(body, 0, 0.05, -0.46);
  g.scale.setScalar(size);
  ell(body, fur, 0, 0, 0, 0.266, 0.251, 0.484);
  ell(head, fur, 0, 0, 0, 0.278, 0.266, 0.243);
  ell(
    head,
    i === 5 ? 0xed852c : 0xffdfa8,
    0,
    -0.067,
    0.201,
    0.152,
    i === 5 ? 0.053 : 0.104,
    0.135,
  );
  if (i !== 5) ell(head, 0x291c31, 0, -0.023, 0.315, 0.061, 0.047, 0.047);
  const legs = [],
    ears = [];
  for (let s of [-1, 1]) {
    ell(head, 0x1b1721, s * 0.117, 0.051, 0.215, 0.039, 0.049, 0.043);
    ell(head, lit(0xfffef7), s * 0.113, 0.06, 0.249, 0.009, 0.009, 0.009);
    if (i !== 5) {
      const ear = ell(
        head,
        i === 0 ? 0x794130 : fur,
        s * 0.177,
        i === 0 ? -0.025 : i === 2 ? 0.336 : 0.213,
        0,
        0.085,
        i === 2 ? 0.234 : 0.144,
        0.079,
      );
      ear.rotation.z = -s * 0.34;
      ears.push(ear);
      if (i === 1 || i === 2) {
        ell(ear, 0xd88586, 0, 0.05, 0.52, 0.54, 0.72, 0.54);
        if (i === 1)
          cyl(
            head,
            fur,
            s * 0.153,
            0.235,
            0,
            0.112,
            0.203,
            0.012,
            5,
          ).rotation.z = -s * 0.24;
        for (const j of [-1, 0, 1])
          rod(
            head,
            0xf9e5be,
            V(s * 0.1, -0.064, 0.287),
            V(s * 0.31, -0.064 + j * 0.04, 0.297),
            0.005,
            0.002,
            4,
          );
      }
      if (i === 4) {
        rod(
          head,
          0x704127,
          V(s * 0.177, 0.39, 0.055),
          V(s * 0.325, 0.49, 0.072),
          0.027,
          0.011,
        );
        rod(
          head,
          0x704127,
          V(s * 0.194, 0.43, 0.061),
          V(s * 0.132, 0.584, 0.037),
          0.026,
          0.014,
        );
        for (let n = 0; n < 4; n++)
          ell(
            body,
            0xffefca,
            s * 0.232,
            0.077,
            -0.18 + n * 0.099,
            0.027,
            0.024,
            0.026,
          );
      }
      if (i === 4)
        rod(
          head,
          0x69452d,
          V(s * 0.101, 0.183, 0),
          V(s * 0.221, 0.548, 0.095),
          0.04,
          0.022,
        );
    }
    if (i === 5) {
      ell(body, 0xf2d391, s * 0.211, 0.043, -0.074, 0.112, 0.16, 0.342);
    }
    for (let j of i === 5 ? [0] : [-1, 1]) {
      const leg = group(body, s * 0.152, -0.06, j * 0.252);
      legs.push(leg);
      const shin = i === 5 ? 0.038 : i === 4 ? 0.059 : 0.081;
      ell(leg, i === 5 ? 0xed852c : fur, 0, -0.15, 0, shin, 0.224, shin);
      ell(
        leg,
        i === 5 ? 0xed852c : i === 4 ? 0x583d35 : fur,
        0,
        -0.328,
        0.039,
        i === 5 ? 0.107 : shin,
        0.055,
        0.128,
      );
    }
  }
  ell(
    tail,
    fur,
    0,
    0.126,
    -0.123,
    i === 3 ? 0.171 : 0.093,
    i === 3 ? 0.412 : 0.206,
    0.119,
  );
  return {
    kind: "animal",
    p: V(x, 0, z),
    stop: V(x, 0, z + 1.34),
    yaw: 0,
    range: 3,
    object: g,
    i,
    head,
    tail,
    body,
    legs,
    ears,
    name,
    label: i >= 3 ? "Observe " + name : "Greet " + name,
  };
}
export function life({
  hub,
  v,
  cam,
  walk,
  setMode,
  renderer,
  getMode,
  contact,
}) {
  const ui = bar("pauseBar"),
    p = v.root.position,
    rail = railway(hub),
    phone = attachPhone(v.root);
  const breeze = garden(hub.root, p);
  const picking = group(hub.root),
    pets = animals.map(([x, z], i) => pet(picking, x, z, i));
  const fruits = [
    [6.09, -12.29],
    [-6.8, -13.4],
    [13.3, 6.1],
    [-11.81, 7.8],
    [2.63, 22.31],
  ].map(([x, z], i) => orchard(picking, x, z, i));
  fruits.forEach((o) => hub.blocks.push({ p: o.p, r: 0.32, h: 4 }));
  const lookout = {
    kind: "sun",
    p: summit.clone(),
    stop: summit.clone(),
    range: 3.3,
    label: "Watch sunset",
    yaw: 1.23,
  };
  const booth = {
    kind: "contact",
    p: V(8.97, 0, 5.76),
    stop: V(8.97, 0, 7.51),
    range: 2.3,
    label: "Contact Aman",
    yaw: 0,
  };
  const post = group(hub.root, ...booth.p);
  cyl(post, 0x342839, 0, 0.72, 0, 0.068, 1.45);
  box(post, 0xb1533d, 0, 1.33, 0, 1.19, 0.85, 0.653, 0.14);
  sign(post, "✉", 0, 1.33, 0.33, 0.78, 0.62);
  booth.object = post;
  hub.blocks.push({ p: booth.p, r: 0.511, h: 1.76 });
  const bollard = group(
    hub.root,
    summit.x + 1.49,
    summit.y - 0.96,
    summit.z - 4.01,
  );
  bollard.rotation.y = 1.13;
  box(bollard, 0x65462d, 0, 0.64, 0, 0.123, 1.25, 0.123);
  sign(bollard, "GOLDEN HOUR", 0, 1.04, 0, 2.73, 0.62, "#ffe4ac", "#2e2841");
  lookout.object = bollard;
  const actions = [
    ...hub.targets.filter((o) => o.kind === "bench"),
    ...fruits,
    ...pets,
    ...rail.stations,
    lookout,
    booth,
  ];
  hub.targets.push(...fruits, ...pets, lookout, booth);
  for (const target of actions) {
    if (target.kind === "bench") {
      const b = group(hub.root, ...target.p);
      b.rotation.y = target.yaw;
      const pick = box(b, 0xfcd062, 0, 0.64, 0, 2.94, 1.09, 0.934);
      pick.visible = false;
      target.object = pick;
    }
  }
  hub.paths = undefined;
  const shadow = group(v.root),
    held = ell(shadow, 0xffc222, 0, 0, 0, 0.107, 0.115, 0.102);
  held.visible = false;
  const pickup = bar("snack"),
    hint = bar("guideBar");
  let current,
    at = 0,
    from,
    angle,
    seat = 0,
    play = false,
    away = false,
    game = null,
    eating = null,
    last = 0,
    guide = null,
    lock = 0;
  const trail = new T.InstancedMesh(
    new T.OctahedronGeometry(0.107),
    lit(0x7bfaff),
    190,
  );
  trail.frustumCulled = false;
  trail.count = 0;
  hub.root.add(trail);
  function cameraFor(local, aim, k = 0.17) {
    const offset = local.applyAxisAngle(V(0, 1, 0), current.yaw || 0);
    followShot(cam, p.clone().add(offset), p.clone().add(aim), k);
  }
  function stopRoute() {
    guide = null;
    hint.hide();
    trail.count = 0;
    walk.reset();
  }
  function navigate(target, automatic = true, done = null) {
    stopRoute();
    const goal = target.stop || target.p;
    const steps = route(hub, p, goal);
    if (!steps.length && p.distanceTo(goal) > 4.6) {
      hint.show("That path is blocked.", { Close: stopRoute });
      return;
    }
    guide = { target, goal, steps: [p.clone(), ...steps], automatic, done };
    const m = new T.Matrix4();
    let count = 0;
    for (let j = 1; j < guide.steps.length; j++) {
      let a = guide.steps[j - 1],
        b = guide.steps[j],
        d = a.distanceTo(b);
      for (let k = 0; k < d && count < 190; k += 0.49) {
        const pos = a.clone().lerp(b, k / d);
        m.makeTranslation(pos.x, 0.19 + hub.terrainHeight(pos.x, pos.z), pos.z);
        trail.setMatrixAt(count++, m);
      }
    }
    trail.count = count;
    trail.instanceMatrix.needsUpdate = true;
    hint.show(target.label, { Cancel: stopRoute });
    if (profile.preference.friend) {
      const map = document.createElement("canvas");
      map.width = map.height = 184;
      map.setAttribute("aria-label", "A.M.I. · route to " + target.label);
      const ctx = map.getContext("2d");
      ctx.translate(92, 92);
      ctx.strokeStyle = "#67e6ed90";
      ctx.lineWidth = 2;
      for (const radius of [12, 30, 68, 84]) {
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const o of hub.targets.filter((o) => o.kind === "door")) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(o.p.x * 1.2, o.p.z * 1.2);
        ctx.stroke();
        ctx.fillStyle = "#85c2d2";
        ctx.fillRect(o.p.x * 1.2 - 3, o.p.z * 1.2 - 3, 6, 6);
      }
      ctx.strokeStyle = "#91faff";
      ctx.shadowColor = "#00edff";
      ctx.shadowBlur = 5;
      ctx.lineWidth = 4;
      ctx.beginPath();
      guide.steps.forEach((o) => ctx.lineTo(o.x * 1.2, o.z * 1.2));
      ctx.stroke();
      for (const pt of [p, goal]) {
        ctx.fillStyle = pt === goal ? "#ffb675" : "white";
        ctx.beginPath();
        ctx.arc(pt.x * 1.2, pt.z * 1.2, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      hint.el.prepend(map);
    }
    if (automatic)
      walk.walkTo(
        hub,
        goal,
        null,
        () => {
          if (!guide) return;
          const ok = Math.hypot(p.x - goal.x, p.z - goal.z) < 1.31;
          stopRoute();
          if (ok) {
            // Activities emit their own context as soon as they begin.
            if (done) done();
            else emit("context", "arrival");
          } else
            hint.show("Move closer to the marked side.", { Close: stopRoute });
        },
        target.kind === "animal",
      );
  }
  function restore(where, heading) {
    game?.close?.();
    game = null;
    play = false;
    phone.visible = false;
    current = null;
    bollard.visible = true;
    hub.sunset(false);
    ui.el.classList.remove("sunset");
    ui.hide();
    setMode("play");
    v.expression(0, 0, 0);
    v.head.rotation.x = 0;
    const a = where || p.clone();
    walk.spawn(a, heading ?? angle, 6.84);
  }
  function choose(t) {
    if (!t || current) return;
    if (walk.overview) walk.follow();
    if (t.kind === "station") return trainMenu(t);
    if (t.kind === "fruit" && t.ready > last) {
      hint.show("The next fruit is growing.", { Close: stopRoute });
      return;
    }
    navigate(t, true, () => begin(t));
  }
  function trainMenu(station) {
    walk.reset();
    const s =
      station ||
      rail.stations
        .slice()
        .sort((a, b) => p.distanceTo(a.stop) - p.distanceTo(b.stop))[0];
    const board = (to) => {
      ui.hide();
      navigate(s, true, () => {
        begin(s);
        rail.board(s, to, v, cam, restore);
      });
    };
    ui.show("Take a tour of AMANVERSE?", {
      "Take City Tour": () => board(null),
      "Travel to a Station": () =>
        ui.show("Destination", {
          ...Object.fromEntries(
            rail.stations.map((o) => [o.name, () => board(o)]),
          ),
          Back: () => trainMenu(s),
        }),
      Cancel: ui.hide,
    });
  }
  function begin(o) {
    stopRoute();
    ui.hide();
    current = o;
    from = p.clone();
    angle = o.yaw || 0;
    at = 0;
    seat = 0;
    away = false;
    setMode("activity");
    discover("curious", o.key || o.kind + (o.i ?? ""));
    emit("context", o.kind);
    if (o.kind === "contact") {
      restore();
      contact();
    }
  }
  function hit(ray) {
    const picks = [];
    for (let item of actions) {
      if (item.kind === "fruit" && item.ready > last) continue;
      const h = ray.intersectObject(item.object, true)[0];
      if (h) picks.push([h.distance, item]);
    }
    const train = ray.intersectObject(rail.train, true)[0];
    if (train) picks.push([train.distance, null]);
    if (!picks.length) return false;
    const selected = picks.sort((a, b) => a[0] - b[0])[0][1];
    if (selected) choose(selected);
    else trainMenu();
    return true;
  }
  function stand() {
    away = true;
    at = 0;
    ui.hide();
  }
  async function openGame(key) {
    if (play) return;
    play = true;
    ui.hide();
    phone.visible = true;
    fx("ping");
    try {
      let lib = await import("./games");
      if (!current || !play) return;
      game = await lib.games(key, renderer, () => {
        play = false;
        phone.visible = false;
        game = null;
        benchMenu();
      });
    } catch (error) {
      console.error(error);
      play = false;
      phone.visible = false;
      benchMenu();
    }
  }
  function benchMenu() {
    ui.show("Take a little break.", {
      "Just Relax": () =>
        ui.show("Enjoy the view.", {
          Activities: benchMenu,
          "Stand Up": stand,
        }),
      "Play Chess": () => openGame("chess"),
      "AMANVERSE Dash": () => openGame("dash"),
      "Memory Match": () => openGame("memory"),
      "Tic-Tac-Toe": () => openGame("tic"),
      "Stand Up": stand,
    });
  }
  function eat(moving) {
    if (!profile.pocket.length || eating) return;
    pickup.hide();
    const i = profile.pocket.shift();
    save();
    eating = { i, t: 0, moving };
    held.material = new T.MeshStandardMaterial({ color: fruitColors[i] });
    if (!moving) {
      begin({ kind: "eat", yaw: walk.controls.getAzimuthalAngle() });
    }
  }
  function pocket() {
    if (!profile.pocket.length) return;
    pickup.show(
      fruitNames[profile.pocket[0]] + " · " + profile.pocket.length + " saved",
      {
        "Eat Now": () => eat(false),
        "Eat While Walking": () => eat(true),
        "Save for Later": pickup.hide,
      },
    );
  }
  function bites(dt, t) {
    if (!eating) return;
    eating.t += dt;
    const a = eating.t,
      u = a % 1.34;
    if (a >= 4.02) {
      held.visible = false;
      held.material.dispose();
      v.expression(0, 0, 0);
      eating = null;
      if (current?.kind === "eat") restore();
      return;
    }
    const k = ramp(u, 0.07, 0.54) * (1 - ramp(u, 0.82, 1.32));
    const q = v.pose(),
      mouth = q[3].clone().add(V(0.096, 0.045, 0.193));
    const wrist = V(0.29, 0.948, 0.229).lerp(mouth, k);
    q[11].copy(wrist);
    q[12].copy(wrist).add(V(-0.101, 0.056, 0.043));
    q[10].lerp(V(0.331, 1.109, 0.312), 0.84);
    v.render(q, false, t);
    v.expression(0, 0.12, Math.sin(a * 17) * 0.78 * k);
    held.visible = true;
    held.position.copy(wrist).add(V(-0.079, 0.038, 0.03));
    held.scale.setScalar(0.105 * (1 - a / 4.28));
  }
  function animate(t, dt) {
    last = t;
    rail.update(t);
    breeze(t, walk.velocity.length());
    if (guide) {
      if (guide.automatic && !walk.travelling) stopRoute();
      else if (!guide.automatic && p.distanceTo(guide.goal) < 1.49) {
        stopRoute();
        emit("context", "arrival");
      }
    }
    for (let o of fruits) {
      o.fruit.visible = t >= o.ready;
      if (current !== o) o.branch.rotation.x = Math.sin(t + o.i) * 0.023;
      o.leaves.forEach((l, j) => {
        const u = 1 - (o.ready - t) / 56;
        l.visible = u >= 0 && u < 0.045;
        l.position.y = -u * 52 + j * 0.027;
        l.rotation.y = t * 4;
      });
    }
    for (const pet of pets) {
      const dist = pet.p.distanceTo(p);
      if (dist > 26 && Math.floor(t * 10) % 4) continue;
      const { object, i, head, body, tail, legs, ears } = pet;
      const near = current === pet,
        calm = guide?.target === pet;
      const approach = near
        ? ramp(at, 0.56, 1.86) * (1 - ramp(at, i === 2 ? 3.08 : 3.66, 4.51))
        : 0;
      const flee = walk.velocity.length() > 3.2 && !calm && dist < 3.7;
      const follow = i === 0 && pet.follow > t && dist < 5 && !near;
      const a = t * 0.94 + i;
      const rest =
        !near && dist > 3.1 ? clamp((Math.sin(a * 0.49) - 0.53) * 4) : 0;
      const target = pet.p
        .clone()
        .add(V(0.43 * Math.sin(a), 0, 0.34 * Math.cos(a)));
      let yaw =
        dist < 3.25
          ? Math.atan2(p.x - pet.p.x, p.z - pet.p.z)
          : Math.sin(a) * 1.24;
      if (flee) {
        target.add(pet.p.clone().sub(p).setY(0).setLength(1.02));
        yaw += pi;
      } else if (follow) target.lerp(p, 0.54).setY(0);
      if (near) {
        const rub =
          i === 1 ? ramp(at, 1.78, 2.39) * (1 - ramp(at, 3.14, 3.82)) : 0;
        const back = i === 2 ? ramp(at, 3.18, 4.18) : 0;
        yaw = i === 1 ? -0.97 * rub : i === 2 ? 2.61 * back : 0;
        if (i < 3) {
          // Aim relative to the planted knee, independent of the last path cell.
          const touch = p
            .clone()
            .add(
              V(-0.175 + 0.22 * rub, 0, -[1.09, 0.926, 0.893][i] + 0.25 * rub),
            );
          target.lerp(touch, approach);
          if (i === 2) target.x += 0.31 * back;
        } else {
          target.lerp(
            pet.p.clone().add(V(0.18, 0, -0.66 + 0.35 * ramp(at, 2, 3.35))),
            approach,
          );
        }
      }
      // Limit roaming to the accessible verge. Ease into flight and back to the home position.
      if (!near) {
        for (const b of hub.blocks) {
          const dx = target.x - b.p.x,
            dz = target.z - b.p.z;
          const r = b.r + 0.26 * object.scale.x;
          const d2 = dx * dx + dz * dz;
          if (d2 < r * r && d2 > 1e-8) {
            const extra = r / Math.sqrt(d2) - 1;
            target.x += dx * extra;
            target.z += dz * extra;
          }
        }
        if (hub.restricted(target.x, target.z)) target.copy(pet.p);
      }
      const pace = clamp(object.position.distanceTo(target) * 4);
      object.position.lerp(target, 1 - Math.exp(-dt * (near ? 14 : 6)));
      const hop =
        i === 2
          ? Math.abs(Math.sin(near ? (at - 3.15) * 6.43 : t * 4)) *
            (near ? 0.179 : 0.108) *
            (1 - approach)
          : 0;
      object.position.y = hop;
      steer(object, yaw, 1 - Math.exp(-dt * 5.5));
      body.position.y = 0.44 + 0.011 * Math.sin(t * 4 + i) - rest * 0.135;
      legs.forEach(
        (l, j) =>
          (l.rotation.x =
            (j === 1 || j === 2 ? -1 : 1) *
            (Math.sin(t * 8) * 0.42 * pace + 0.77 * rest)),
      );
      const feed =
        rest * 0.65 +
        (i === 5 ? 0.89 * Math.max(0, Math.sin(t * 3.27)) ** 5 : 0);
      const sniff =
        near && i === 0 ? ramp(at, 1.21, 1.7) * (1 - ramp(at, 2.12, 2.49)) : 0;
      head.rotation.x =
        0.091 * Math.sin(t * 2) -
        approach * 0.23 +
        feed +
        sniff * 0.32 * Math.sin(t * 17);
      head.rotation.y = Math.sin(t * 1.5) * (0.084 + 0.24 * rest);
      head.rotation.z =
        approach * (i === 1 ? 0.45 : i === 0 ? 0.17 : 0) * Math.sin(at * 3);
      ears.forEach(
        (ear, j) =>
          (ear.rotation.x =
            0.062 * Math.sin(a * 3) +
            0.38 * Math.max(0, Math.cos(t * 2 + j)) ** 18),
      );
      tail.rotation.z =
        Math.sin(t * (near && i === 0 ? 15 : 3)) *
        (near && i === 0 ? 0.96 : 0.32);
      tail.rotation.y = Math.sin(t * 4) * 0.49;
    }
    if (!current) {
      bites(dt, t);
      return;
    }
    const o = current;
    at += dt;
    if (o.kind === "station") return;
    const f = ramp(at, 0, 0.66);
    steer(v.root, angle + pi, Math.min(1, dt * 7));
    if (o.kind === "bench") {
      const k = away ? 1 - ramp(at, 0.14, 1.34) : ramp(at, 0.42, 1.71);
      p.lerpVectors(from, o.p, ramp(k, 0, 0.68));
      if (k < 0.52) {
        walkPose(v, t, from, o.p, ramp(k, 0, 0.68));
        if (away) steer(v.root, angle, 0.42);
      } else {
        steer(v.root, angle, 0.41);
        seatedPose(v, t, ramp(k, 0.52, 1), play);
      }
      cameraFor(V(2.76, 1.9, 4.36), V(0, 0.974, 0));
      if (!seat && at > 1.82) {
        seat = 1;
        benchMenu();
      }
      if (away && at > 1.44) restore(from, angle + pi);
    } else if (o.kind === "fruit") {
      const lift = clamp((at - 0.87) / 0.91),
        jump = Math.sin(pi * lift) * 0.774;
      p.y = from.y + jump;
      const q = v.idle(t);
      const stretch = ramp(at, 0.65, 1.26) * (1 - ramp(at, 1.41, 2.17));
      const bend = Math.sin(pi * ramp(at, 0.24, 0.91)) * 0.24;
      for (let i of [0, 1, 2, 3, 4, 5, 9, 13, 17]) q[i].y -= bend;
      for (let i of [6, 14]) q[i].z += bend * 0.81 + jump * 0.19;
      const start = o.fruit.getWorldPosition(V());
      reach(q, v, start, stretch);
      v.render(q, false, t);
      v.head.rotation.x = -0.52 * stretch;
      if (at >= 1.26 && !seat) {
        seat = 1;
        fx("pluck");
        o.ready = t + 56;
        o.fruit.visible = false;
        profile.pocket.push(o.i);
        save();
        discover("fruit", o.i);
        held.material = o.fruit.children[0].material;
        held.scale.setScalar(0.103);
        held.visible = true;
      }
      if (seat) {
        o.branch.rotation.x =
          0.14 * Math.sin(32 * at) * Math.exp(-3 * (at - 1.26));
        held.position.copy(q[11]).lerp(q[12], 0.73);
      }
      cameraFor(V(3.32, 2.1, 3.98), V(0, 1.46, 0));
      if (at > 2.45) {
        held.visible = false;
        p.y = from.y;
        restore();
        pocket();
      }
    } else if (o.kind === "animal") {
      const k = ramp(at, 0.41, 1.37) * (1 - ramp(at, 3.81, 4.51));
      const q = v.idle(t);
      for (let j of [0, 1, 2, 3, 4, 5, 9, 13, 17]) {
        q[j].y -= 0.48 * k;
        q[j].z += 0.173 * k;
      }
      q[6].lerp(V(0.19, 0.156, 0.293), k);
      q[14].lerp(V(-0.196, 0.48, 0.43), k);
      q[7].z -= 0.23 * k;
      q[15].z += 0.38 * k;
      q[18].lerp(V(-0.293, 0.697, 0.208), k);
      q[19].lerp(V(-0.208, 0.581, 0.352), k);
      q[20].lerp(V(-0.17, 0.525, 0.449), k);
      // Keep the free hand low during observation. Offer a palm first, then stroke the head.
      for (const j of [10, 11, 12])
        q[j].lerp(
          V(0.237, [0.69, 0.505, 0.45][j - 10], [0.066, 0.25, 0.346][j - 10]),
          k,
        );
      if (o.i < 3) {
        const petting =
          ramp(at, 1.67, 2.43) * (1 - ramp(at, o.i === 2 ? 3.04 : 3.42, 3.97));
        const start = p.clone().add(V(-0.19, o.i === 0 ? 0.59 : 0.47, -0.54));
        const crown = o.head.localToWorld(
          V(0, 0.271, 0.048 + 0.099 * Math.sin(t * 7)),
        );
        const offer = start.lerp(crown, petting);
        const lean = (o.i === 0 ? 0.041 : 0.127) * k;
        for (const j of [2, 3, 4, 9, 17]) {
          q[j].y -= lean * 0.54;
          q[j].z += lean;
        }
        reach(q, v, offer, k);
      }
      v.render(q, false, t);
      v.head.rotation.x += 0.43 * k;
      cameraFor(
        o.i === 5
          ? V(2.65, 1.83, 0.53)
          : o.i === 2
            ? V(-1.98, 1.72, -0.18)
            : V(-2.56, 1.36, 0.61),
        V(0, 0.69, o.i < 3 ? -0.476 : -0.81),
      );
      if (at > 1.65 && !seat) {
        seat = 1;
        fx(o.i === 0 ? "dog" : o.i === 1 ? "purr" : "chirp");
      }
      if (at > 4.51) {
        discover("animal", o.i);
        o.follow = t + 6;
        restore();
      }
    } else if (o.kind === "sun") {
      v.update(dt, t);
      followShot(
        cam,
        p.clone().add(V(5.73, 2.38, 0.16)),
        p.clone().add(V(-25, 3.05, -9)),
        0.08,
      );
      if (!seat) {
        seat = 1;
        bollard.visible = false;
        hub.sunset(true);
        ui.el.classList.add("sunset");
        ui.show("Golden hour · Sunset lookout", { Return: () => restore() });
      }
      if (at > 5.25) unlock("sun");
    } else if (o.kind === "eat") {
      v.update(dt, t);
      bites(dt, t);
    }
  }
  function cancel() {
    if (!current) {
      ui.hide();
      stopRoute();
      return;
    }
    if (play) {
      if (game) game.close();
      return;
    }
    if (current.kind === "station") {
      rail.cancel();
      return;
    }
    if (current.kind === "bench" && seat) {
      stand();
      return;
    }
    if (eating) held.material.dispose();
    held.visible = false;
    eating = null;
    restore(from);
  }
  return {
    animate,
    hit,
    choose,
    cancel,
    pocket,
    actions,
    rail,
    navigate,
    stopRoute,
    get busy() {
      return !!current;
    },
    get target() {
      return current;
    },
    get guidance() {
      return guide;
    },
    get mini() {
      return game;
    },
    get guiding() {
      return !!guide;
    },
    state: () => current?.kind,
  };
}
