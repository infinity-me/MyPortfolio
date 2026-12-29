import * as T from "three";
import { V, group, sign, glow, ell, lit, pi, clamp, ease, tau } from "./shapes";
import { projects } from "./projects";
import { buildRobot } from "./robot";
import {
  on,
  emit,
  save,
  profile,
  earned,
  bond,
  unlock,
  discover,
} from "./records";
import { contact, display } from "./portfolio";
import { bar, $ } from "./actions";
import { fx, audio } from "./sound";
import { roads } from "./portals";
import { site } from "./districts";
const prompts = [
  "Hey there, human!",
  "You're curious. I like that.",
  "Have you explored my creator's world yet?",
  "I've always wondered what's beyond this desk.",
  "Can I come with you?",
];
const near = [
  "Technology can make learning a little easier.",
  "Even splitting bills can become an engineering problem.",
  "Adventure detected. Shall we travel?",
  "This is where Aman turned business problems into software.",
  "Some memories deserve their own universe.",
  "Think you can beat me in a quiz?",
  "An intelligence system exploring human potential. Interesting, right?",
];
const lines = {
  animal: "Kindness detected. I like humans like you.",
  bench: "Finally! My imaginary legs were getting tired.",
  chess: "Careful. I've calculated at least three possibilities.",
  train: "Next stop: another brilliant idea.",
  fruit: "Can robots eat mangoes? Asking for a friend.",
  sun: "Even pixels can appreciate a sunset.",
  arrival: "Here we are!",
  tap: "Hey! He was concentrating!",
  win: "I knew you could do it!",
};
const prefs = () => profile.preference;
export function companion({
  office,
  scene,
  player,
  cam,
  walk,
  world,
  mode,
  town,
  enter,
  quick,
}) {
  const ami = buildRobot(office.room),
    robot = ami.root,
    desk = V(0.483, 0.758, 0.877);
  const speech = bar("amiSpeech"),
    button = document.createElement("button");
  button.id = "amiButton";
  button.textContent = "A.M.I.  ·  R";
  button.title = "Ask Aman's Mechanical Intelligence";
  $("hud").append(button);
  robot.position.copy(desk);
  robot.rotation.y = pi - 0.44;
  const projection = group(robot);
  const heart = sign(
    projection,
    "♥",
    0.17,
    0.33,
    0.01,
    0.127,
    0.098,
    "#ff87ae",
  );
  const ribbons = Array.from({ length: 11 }, (_, i) =>
    glow(robot, 0x54fffb, 0, 0, 0, 0.092 - i * 0.006),
  );
  let now = 0,
    greet = -10,
    since = -10,
    until = -1,
    celebrate = -10,
    lastChat = -100,
    context = null,
    pose = "watch",
    prevMode = "",
    spin = -12,
    dismissed = -10,
    inviting = false,
    previous = -1,
    lastInput = 0;
  const speak = (words, mood = "joy", force = false) => {
    if (
      !force &&
      (!prefs().friend ||
        prefs().quiet ||
        prefs().bubbles === false ||
        prefs().frequency === "Never")
    )
      return;
    pose = mood;
    since = now;
    lastChat = now;
    until = now + 3.52;
    speech.show(words, {});
    if (prefs().voice) fx("servo");
  };
  function occurred(key) {
    if (!lines[key]) return;
    if (key === "win") celebrate = now;
    const interval = prefs().frequency === "Occasional" ? 16 : 2.7;
    if (now - lastChat > interval || key === "arrival" || key === "win") {
      const reply =
        key === "fruit" && town()?.target?.i > 0
          ? "Save one for the journey."
          : lines[key];
      speak(reply, key === "animal" ? "love" : "joy");
    }
  }
  on("context", occurred);
  on("win", () => occurred("win"));
  on("unlock", () => {
    if (prefs().friend) celebrate = now;
  });
  on("reset", () => {
    speech.hide();
    inviting = false;
    robot.position.copy(desk);
  });
  function invite() {
    inviting = true;
    pose = "wow";
    since = now;
    until = Infinity;
    speech.show(prompts[4], {
      "Of course, little buddy!": accept,
      "Maybe next time.": () => {
        inviting = false;
        prefs().friend = false;
        profile.taps = 4;
        save();
        dismissed = now;
        speak("I'll be here whenever you need me.", "sad", true);
      },
    });
  }
  function accept() {
    inviting = false;
    prefs().friend = true;
    profile.taps = 5;
    save();
    spin = now;
    unlock("ami");
    speak("Adventure mode activated!", "joy", true);
  }
  function tap() {
    if (now - greet < 0.42 || inviting) return;
    audio(true);
    greet = now;
    bond();
    discover("curious", "robot");
    if (prefs().friend) {
      spin = now;
      fx("chirp");
      ask();
      return;
    }
    const n = Math.min(4, profile.taps++);
    save();
    if (n === 4) invite();
    else speak(prompts[n], ["joy", "curious", "wow", "watch"][n], true);
  }
  robot.userData.click = tap;
  robot.userData.hint = "A.M.I. · Wake up";
  const close = () => $("sheet").close();
  const choices = (lead, answers, tail = "") => {
    display(
      "quick",
      "Ask A.M.I.",
      `<small>Aman’s Mechanical Intelligence</small><p>${lead}</p><div class="choices">${Object.keys(
        answers,
      )
        .map((k, i) => '<button data-reply="' + i + '">' + k + "</button>")
        .join("")}</div>${tail}`,
    );
    document.querySelectorAll("[data-reply]").forEach(
      (b) =>
        (b.onclick = () => {
          bond();
          Object.values(answers)[b.dataset.reply]();
        }),
    );
  };
  function settings() {
    choices(
      "Companion preferences",
      {
        [prefs().friend ? "Dismiss A.M.I." : "Summon A.M.I."]: () => {
          close();
          if (prefs().friend) {
            prefs().friend = false;
            save();
            speech.hide();
          } else accept();
        },
        Back: ask,
      },
      Object.entries({
        voice: "Voice and greeting sounds",
        bubbles: "Dialogue bubbles",
        quiet: "Quiet companion",
        ...(earned("master")
          ? {
              gold: "Golden A.M.I.",
              constellation: "Plaza constellation",
              free: "Explorer flight · use View from above, WASD, Space and Shift",
            }
          : {}),
      })
        .map(
          ([id, text]) =>
            '<label><input type="checkbox" data-pref="' +
            id +
            '" ' +
            (prefs()[id] ? "checked" : "") +
            "> " +
            text +
            "</label>",
        )
        .join("") +
        '<label>Dialogue <select id="frequency">' +
        ["Normal", "Occasional", "Never"]
          .map(
            (s) =>
              "<option " +
              (prefs().frequency === s ? "selected" : "") +
              ">" +
              s +
              "</option>",
          )
          .join("") +
        "</select></label>" +
        (earned("ami")
          ? '<label>LED color <input type="color" id="ledChoice" value="' +
            prefs().color +
            '"></label>'
          : ""),
    );
    document.querySelectorAll("[data-pref]").forEach(
      (el) =>
        (el.onchange = () => {
          prefs()[el.dataset.pref] = el.checked;
          save();
        }),
    );
    $("frequency").onchange = (e) => {
      prefs().frequency = e.target.value;
      save();
    };
    if ($("ledChoice"))
      $("ledChoice").oninput = (e) => {
        prefs().color = e.target.value;
        save();
      };
  }
  function destinations(bench = false) {
    if (mode() === "studio") {
      close();
      enter();
    }
    const hub = world().hub;
    if (world().level !== hub) {
      close();
      enter();
    }
    const closest = (kind) =>
      hub.targets
        .filter((o) => o.kind === kind)
        .sort(
          (a, b) =>
            a.p.distanceTo(player.root.position) -
            b.p.distanceTo(player.root.position),
        )[0];
    const go = (obj, automatic = true) => {
      close();
      if (!prefs().friend) {
        prefs().friend = true;
        unlock("ami");
        save();
      }
      if (bench) {
        town().choose(obj);
        return;
      }
      town().navigate(obj, automatic);
      speak("Follow the lights.", "wow");
    };
    if (bench) return go(closest("bench"));
    const buttons = {};
    buttons["Technology districts"] = () =>
      choices(
        "Which road should we follow?",
        Object.fromEntries(
          roads.map((name, i) => [
            name + " Road",
            () =>
              go(
                { label: name + " Road", p: site(i, 31.31) },
                $("pilot").checked,
              ),
          ]),
        ),
        '<label><input id="pilot" type="checkbox" checked> Walk automatically</label>',
      );
    projects.forEach(
      ([name], i) =>
        (buttons[name] = () =>
          go({ label: name, p: site(i, 31.34) }, $("pilot").checked)),
    );
    for (const [kind, name] of Object.entries({
      about: "Four pioneers",
      gallery: "Gallery",
      campus: "University",
      station: "Railway station",
      contact: "Contact center",
      bench: "Nearest bench",
      sun: "Sunset lookout",
    }))
      buttons[name] = () => {
        const obj = closest(kind);
        if (!obj) return answer("I can guide you from the plaza.");
        go(
          {
            ...obj,
            stop:
              obj.stop ||
              {
                about: V(0, 0, 6),
                gallery: V(0, 0, 31),
                campus: obj?.p.clone().setLength(31.88),
              }[kind],
          },
          $("pilot").checked,
        );
      };
    choices(
      "Where should we go?",
      buttons,
      '<label><input id="pilot" type="checkbox" checked> Walk automatically</label><small>Turn off to follow the glowing trail yourself.</small>',
    );
  }
  function rps(response = "Choose a move.") {
    const hands = ["Rock", "Paper", "Scissors"];
    const games = Object.fromEntries(
      hands.map((name, i) => [
        name,
        () => {
          const k = Math.floor(Math.random() * 3),
            win = (i - k + 3) % 3;
          if (win === 1) emit("win");
          rps(
            "I chose " + hands[k] + ". " + ["Draw!", "You win!", "I win!"][win],
          );
        },
      ]),
    );
    choices(response, { ...games, Back: ask });
  }
  function answer(text) {
    choices(text, { "Ask again": ask, "Portfolio journal": quick });
  }
  const options = {
    "Tell me about Aman": () =>
      answer(
        "Maurya Aman Satyendra is a full-stack, Android and AI systems developer studying computer science at UIET, CSJMU in Kanpur.",
      ),
    "Show me his projects": quick,
    Technologies: () =>
      answer(
        [...new Set(projects.flatMap((p) => p[3].split(" · ")))].join(" · "),
      ),
    Achievements: quick,
    "Take me somewhere": () => destinations(),
    "Recommend a project": () => {
      previous = (previous + 1) % 7;
      const p = projects[previous];
      answer(p[0] + " · " + p[2]);
    },
    "A fun fact": () =>
      answer(
        "Look closely at the four statues in the plaza. Each holds a clue to their work.",
      ),
    "Play a game": () =>
      choices("Your move.", {
        "Rock, paper, scissors": () => rps(),
        "Take me to a bench": () => destinations(true),
      }),
    Contact: () => contact(),
    "Show me something hidden": () =>
      answer(
        "Find the brightest star after the final chapter. Or try the pillow in the studio.",
      ),
    Preferences: settings,
  };
  function ask() {
    if (inviting) return;
    choices(
      "What would you like to discover?",
      options,
      '<form id="askLocal"><input aria-label="Ask A.M.I." maxlength="150" placeholder="Ask about a project or skill"><button>Ask</button></form>',
    );
    $("askLocal").onsubmit = (e) => {
      e.preventDefault();
      bond();
      const s = e.target.firstChild.value.toLowerCase();
      if (/(take|guide|walk|go|where)/.test(s)) {
        const n = projects.findIndex((o) =>
          s.includes(o[0].split(" ")[0].toLowerCase()),
        );
        if (n >= 0) {
          close();
          if (mode() === "studio" || world().level !== world().hub) enter();
          if (!prefs().friend) accept();
          town().navigate({ p: site(n, 31.31), label: projects[n][0] });
          return;
        }
      }
      const project = projects.find((o) =>
        s.includes(o[0].toLowerCase().split(" ")[0]),
      );
      if (project)
        return answer(project[0] + " · " + project[2] + " " + project[3]);
      if (/(take|guide|walk|go|where)/.test(s)) return destinations();
      const match = [
        /aman|about|creator|study/,
        /project|work/,
        /skill|tech|react|python/,
        /award|cert/,
        /guide|walk|go|where|take/,
        /recommend/,
        /fact/,
        /game|play/,
        /email|talk|contact|call/,
        /secret|hidden|hint/,
        /color|voice|mute|summon/,
      ].findIndex((re) => re.test(s));
      if (match < 0) {
        const fallback =
          "I can answer questions about Aman, his projects, tools and achievements.";
        if (import.meta.env.VITE_AMI_SERVICE !== "enabled")
          return answer(fallback);
        const form = e.target;
        form.querySelector("button").disabled = true;
        // Only an explicitly configured same-origin service receives the question. No browser-side API keys.
        fetch("/api/ami", {
          method: "POST",
          mode: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: s }),
          signal: AbortSignal.timeout(6800),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (!form.isConnected || !$("sheet").open) return;
            const safe = document.createElement("span");
            safe.textContent =
              typeof data?.answer === "string"
                ? data.answer.slice(0, 1200)
                : fallback;
            answer(safe.innerHTML);
          })
          .catch(() => {
            if (form.isConnected && $("sheet").open) answer(fallback);
          });
      } else Object.values(options)[match]();
    };
  }
  button.onclick = ask;
  function update(t, dt, sec) {
    now = t;
    const state = mode(),
      room =
        state === "studio" ||
        state === "storyAction" ||
        (state === "film" && sec < 4.72);
    if (prevMode !== state) {
      if (state !== "studio" && inviting) {
        inviting = false;
        profile.taps = 4;
        save();
        speech.hide();
      }
      if (["film", "portal", "atlas", "storyAction"].includes(state))
        speech.hide();
      prevMode = state;
    }
    if (now > until && !speech.el.hidden) speech.hide();
    const parent = room ? office.room : scene;
    const target = room
      ? desk.clone()
      : player.root.position.clone().add(V(0.81, 1.63, 0));
    const active = prefs().friend;
    const progress = Number(document.body.style.getPropertyValue("--story"));
    robot.visible =
      state !== "atlas" && (room || active) && (!walk.overview || room);
    if (!robot.visible) return;
    const riding = !room && town()?.rail?.aboard;
    let flying = !room || inviting || active,
      mood = now - since < 2.63 ? pose : "watch";
    if (room) {
      if (inviting) target.add(V(0, 0.28, 0));
      if (active) {
        const pos = office.visitor.root.position;
        target.copy(pos).add(V(-0.54, 1.46, 0.03));
        if (state === "film" || progress > 0.87)
          target.set(-0.553, 1.28, 0.786);
        if (office.sleeping) {
          target.set(pos.x - 0.64, 1.298, -2.763);
          mood = "sleep";
          if (document.body.dataset.action === "dream") {
            mood = "wow";
            target.y += 0.21 * Math.sin(4 * t);
          }
        }
        if (state === "film" && sec > 3.23) {
          mood = "wow";
          target.lerp(V(0.214, 1.19, 0.921), ease((sec - 3.23) / 1.39));
        }
        if (progress > 0.77 && progress < 0.87) mood = "wow";
        if (t - spin < 1.94) {
          const a = (t - spin) * pi;
          target.set(
            Math.cos(a) * 0.721,
            1.31 + 0.27 * Math.sin(a),
            Math.sin(a) * 0.53,
          );
        }
      } else if (now - greet > 25) mood = "sleep";
      if (now - dismissed < 1.93) mood = "sad";
    } else {
      const { level, nearest } = world(),
        activity = town()?.state();
      const right = V(1, 0, 0)
        .applyQuaternion(cam.quaternion)
        .setY(0)
        .normalize();
      target
        .copy(player.root.position)
        .addScaledVector(
          right,
          activity === "animal" ? 0.65 : activity === "fruit" ? -1.12 : 0.984,
        )
        .addScaledVector(walk.velocity, 0.101);
      if (activity === "fruit") target.y = 1.53;
      else
        target.y +=
          activity === "bench" ? 0.68 : activity === "animal" ? 0.97 : 1.644;
      if (activity === "station") {
        target
          .copy(player.root.position)
          .add(
            V(0.86, 0.91, 0.15).applyAxisAngle(
              V(0, 1, 0),
              player.root.rotation.y,
            ),
          );
        mood = "curious";
      }
      if (activity === "bench" && town()?.mini) mood = "curious";
      if (activity === "animal" || activity === "fruit") mood = "curious";
      if (town()?.guidance) {
        const path = town().guidance.steps;
        while (
          path.length > 1 &&
          path[0].distanceTo(player.root.position) < 2.25
        )
          path.shift();
        target
          .copy(path[0])
          .sub(player.root.position)
          .clampLength(0, 2.61)
          .add(player.root.position);
        target.y += 1.57;
      }
      if (!riding)
        for (const b of level?.blocks || []) {
          if (Math.hypot(target.x - b.p.x, target.z - b.p.z) < b.r + 0.28) {
            target.x = player.root.position.x - right.x * 0.7;
            target.z = player.root.position.z - right.z * 0.7;
            break;
          }
        }
      if (nearest !== context) {
        context = nearest;
        const message =
          nearest?.kind === "door"
            ? near[nearest.i]
            : nearest?.kind === "about"
              ? "Tesla, Ramanujan, Einstein and Lovelace. Which one will you visit first?"
              : null;
        if (
          message &&
          now - lastChat > (prefs().frequency === "Occasional" ? 42 : 8)
        )
          speak(message, "curious");
      }
      if (now - lastChat > 286 && t > 305)
        speak(
          "You've been exploring for quite a while. Want to take a little break?",
        );
    }
    if (robot.parent !== parent || robot.position.distanceTo(target) > 8) {
      parent.add(robot);
      robot.position.copy(target);
    }
    const spinTime = now - Math.max(spin, celebrate);
    const velocity = target.clone().sub(robot.position);
    // A seated companion travels in carriage space. World-space lag can push it through the door on turns.
    robot.position.lerp(
      target,
      riding ? 1 : 1 - Math.exp(-dt * (room ? 5.62 : 8.46)),
    );
    robot.rotation.set(
      0,
      Math.atan2(
        cam.position.x - robot.position.x,
        cam.position.z - robot.position.z,
      ) +
        tau * ease(spinTime / 1.33),
      riding ? 0 : T.MathUtils.clamp(-velocity.x * 0.35, -0.36, 0.36),
    );
    robot.scale.setScalar(room ? 1 : 1.32);
    ami.pose(
      t,
      spinTime < 1.56 ? "love" : mood,
      flying,
      now - greet < 2.12 || spinTime < 1.38 ? 1 : 0,
    );
    if (room && state === "film")
      ami.head.rotation.y += Math.sin(sec * 1.42) * 0.56;
    if (room && inviting)
      ami.head.rotation.y += 1.24 * (1 - ease((now - since) / 1.22));
    if (!room && town()?.state() === "station") ami.head.rotation.y += 0.94;
    if (!room && town()?.state() === "bench") ami.head.rotation.x += 0.39;
    heart.visible = spinTime < 1.21;
    ribbons.forEach((o, i) => {
      o.visible = !room && walk.velocity.length() > 3;
      o.position.copy(velocity).multiplyScalar(-i * 0.086);
      o.position.y += 0.105;
    });
  }
  return {
    ask,
    update,
    robot,
    hit(ray) {
      if (robot.visible && ray.intersectObject(robot, true).length) {
        fx("chirp");
        greet = now;
        spin = now;
        bond();
        ask();
        return true;
      }
      return false;
    },
  };
}
