import * as T from "three";
import { V, group, box, mesh, canvas, pi, rand, ease } from "./shapes";
import { discover } from "./records";
import { projects } from "./projects";
import { contact, certificates, inspect } from "./portfolio";
import { fx } from "./sound";
import { motion, $ } from "./actions";
const chapters = [
  "About me",
  "Education",
  "Technical skills",
  "Projects",
  "Experience",
  "Achievements",
  "Beyond AMANVERSE",
  "Let’s connect",
];
export const problems = [
  "School teams need a shared record of admissions, grades and payments.",
  "A shared home can make personal budgets and split expenses hard to reconcile.",
  "Trip planning gets fragmented across bookings, reviews and itinerary documents.",
  "A store needs to complete sales even when its internet connection drops.",
  "Personal notes and memories get scattered across apps and devices.",
  "A live tournament needs to keep rounds, scores and rankings in sync.",
  "Keyword searches can miss relevant experience and skills.",
];
const spreads = [
  [
    0,
    "Maurya Aman Satyendra",
    "I’m a full-stack developer and computer science student in Kanpur, India. I build products for the web, Android and desktop.",
    "How I work",
    "I like starting with a problem I can observe. A school needs to track attendance. Flatmates need to share expenses. Each project here grew from a question like that.",
  ],
  [
    1,
    "Engineering in Kanpur",
    "I’m studying computer science at the University Institute of Engineering and Technology, Chhatrapati Shahu Ji Maharaj University.",
    "Class of 2028",
    "Alongside my degree I’ve explored mobile development, database design, cloud services and applied AI. I test those skills in internships, competitions and live products.",
  ],
  [
    2,
    "Languages & interfaces",
    "JavaScript, TypeScript, Python, Kotlin, Java and SQL. I work with React, Next.js, Jetpack Compose, Expo and Three.js.",
    "Behind the scenes",
    "FastAPI, Node.js, Socket.io, PostgreSQL, Prisma, SQLite, Room and Supabase. My AI projects also use Qdrant, Gemini and Groq.",
  ],
  ...projects.map(([title, kind, copy, tech, url], i) => [
    3,
    title,
    problems[i],
    "What I built",
    copy + "\n\n" + tech,
    url,
  ]),
  [
    4,
    "Building for people",
    "At KnowledgeBlitz I studied JavaScript and object-oriented design in August 2025. My full-stack internship at SKP Sainik Public School ran from December 2025 to July 2026.",
    "Leading a team",
    "I manage web development at SKP and technical operations at MS Security. I also led design for two national Robo Rumble championships.",
  ],
  [
    5,
    "A pitch in Kanpur",
    "Third prize at Ideathon 2026, CSJM Innovation Foundation. My other recognitions include the UP Uprise Special Prize.",
    "In the gallery",
    certificates.map((c) => c.title).join("\n"),
  ],
  [
    6,
    "One planet",
    "Everything I’ve built so far is just one planet. And there’s an entire universe left to explore.",
    "A note to the future",
    "No limits to learning. No boundaries to creating. Endless possibilities to make a difference.\n\n— Maurya Aman Satyendra",
  ],
  [
    7,
    "Let’s build together",
    "I’m interested in projects where good design and engineering make everyday tasks easier.",
    "Find me",
    "mauryaman2005@gmail.com\n+91 63927 08964\n\ngithub.com/infinity-me\nLinkedIn · Maurya Aman Satyendra",
  ],
];
function ink(index, side) {
  const data = spreads[index];
  return canvas(728, 946, (c, w, h) => {
    let tint = c.createLinearGradient(0, 0, w, 0);
    tint.addColorStop(0, side ? "#aa8762" : "#ebd2ac");
    tint.addColorStop(0.15, "#f8e8c9");
    tint.addColorStop(0.85, "#f8e8c9");
    tint.addColorStop(1, side ? "#ebd2ac" : "#ad8963");
    c.fillStyle = tint;
    c.fillRect(0, 0, w, h);
    const r = rand(195);
    c.fillStyle = "#803a2016";
    for (let i = 0; i < 17000; i++) c.fillRect(r() * w, r() * h, 1.5, 1.5);
    c.fillStyle = "#91542d";
    c.font = "bold 23px monospace";
    c.fillText(
      side
        ? "0" + (data[0] + 1) + "   /   " + chapters[data[0]].toUpperCase()
        : "A M A N V E R S E",
      72,
      84,
    );
    c.fillRect(72, 113, w - 144, 2);
    c.font = "bold 51px Georgia";
    c.fillStyle = "#372139";
    c.fillText(data[side ? 3 : 1], 72, 209, w - 144);
    c.font = "35px Georgia";
    let y = 295;
    for (let paragraph of data[side ? 4 : 2].split("\n")) {
      let line = "";
      for (let word of paragraph.split(" ")) {
        if (c.measureText(line + word).width > w - 144) {
          c.fillText(line, 72, y);
          y += 48;
          line = "";
        }
        line += word + " ";
      }
      c.fillText(line, 72, y, w - 144);
      y += 48;
    }
    c.fillStyle = "#99512b";
    c.font = "26px monospace";
    c.fillText(
      String(index * 2 + 1 + side).padStart(2, "0"),
      side ? w - 117 : 72,
      h - 57,
    );
    c.fillText(side ? "✦  →" : "←  ✦", w * 0.45, h - 57);
  });
}
export function reader(renderer, close) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(38, 1, 0.1, 42);
  const g = group(scene);
  const light = new T.DirectionalLight(0xfff4de, 2.03);
  light.position.set(1.5, 3, 5);
  scene.add(light, new T.AmbientLight(0xffffff, 1.38));
  const cover = group(g);
  box(cover, 0x612d39, 0, 0, -0.103, 2.11, 1.41, 0.077, 0.036);
  const sheets = [];
  function paper(parent, x, z) {
    const m = new T.MeshStandardMaterial({
      roughness: 0.91,
      side: T.DoubleSide,
    });
    return mesh(parent, new T.PlaneGeometry(1, 1.3, 34, 2), m, x, 0, z);
  }
  for (let s of [-1, 1]) {
    box(cover, 0xe6cca1, s * 0.5, 0, -0.038, 1, 1.29, 0.073);
    for (let i = 0; i < 6; i++)
      box(cover, 0xbf9d7a, s * 0.5, -0.646, -0.011 * i, 1, 0.002, 0.003);
    sheets.push(paper(g, s * 0.5, 0.006));
  }
  box(g, 0xad3e28, 0.712, 0.598, 0.015, 0.061, 0.197, 0.003);
  const page = paper(g, 0, 0.016),
    attr = page.geometry.attributes.position,
    base = attr.array.slice();
  const ui = document.createElement("div");
  ui.id = "reader";
  ui.hidden = true;
  ui.innerHTML =
    '<div id="bookmark"><select aria-label="Chapter">' +
    chapters
      .map(
        (c, i) =>
          '<option value="' + i + '">' + (i + 1) + " · " + c + "</option>",
      )
      .join("") +
    '</select><button id="bigText">Aa</button><button id="putAway">Close book</button></div><div id="paperText" hidden></div><div id="bookBtns"><button id="prevPage">←</button><span></span><button id="nextPage">→</button></div>';
  document.body.append(ui);
  let index = 0,
    flip = null,
    openTime = 0,
    down = null;
  const update = (to, animate = true) => {
    if (to < 0 || to >= spreads.length || flip) return;
    const dir = to > index ? 1 : -1;
    const old = sheets[dir === 1 ? 1 : 0].material.map;
    if (animate && motion()) {
      flip = { dir, start: performance.now() / 1000, old };
      page.material.map = old;
      page.material.needsUpdate = true;
      fx("cloth");
    }
    index = to;
    try {
      sessionStorage.setItem("amanverse.page", index);
    } catch {}
    const [id, title, left, subtitle, right, url] = spreads[index];
    discover("book", id);
    sheets.forEach((o, i) => {
      if (o.material.map && o.material.map !== flip?.old)
        o.material.map.dispose();
      o.material.map = ink(index, i);
      o.material.needsUpdate = true;
    });
    ui.querySelector("select").value = id;
    $("paperText").innerHTML =
      "<h2>" +
      title +
      "</h2><p>" +
      left +
      "</p><h3>" +
      subtitle +
      "</h3><p>" +
      right +
      "</p>";
    $("paperText").scrollTop = 0;
    const footer = ui.querySelector("#bookBtns span");
    footer.innerHTML = url
      ? '<a target="_blank" rel="noopener" href="' +
        url +
        '">Visit ' +
        title +
        " ↗</a>"
      : id === 7
        ? '<button id="reachAman">Contact Aman</button>'
        : id === 5
          ? '<button id="recordsBook">Certificates</button>'
          : index + 1 + " / " + spreads.length;
    if (id === 7) $("reachAman").onclick = contact;
    if (id === 5) $("recordsBook").onclick = () => inspect(0);
    $("prevPage").disabled = index === 0;
    $("nextPage").disabled = index === spreads.length - 1;
  };
  function finish() {
    if (flip) {
      flip.old.dispose();
      flip = null;
    }
    page.visible = false;
  }
  $("putAway").onclick = () => {
    finish();
    ui.hidden = true;
    close();
  };
  $("bigText").onclick = () => ($("paperText").hidden = !$("paperText").hidden);
  $("prevPage").onclick = () => update(index - 1);
  $("nextPage").onclick = () => update(index + 1);
  ui.querySelector("select").onchange = (e) => {
    finish();
    update(spreads.findIndex((s) => s[0] === +e.target.value));
  };
  ui.onpointerdown = (e) => {
    if (e.target === ui) down = e.clientX;
  };
  ui.onpointerup = (e) => {
    if (down === null) return;
    const dx = e.clientX - down;
    down = null;
    update(
      index +
        (Math.abs(dx) > 23
          ? Math.sign(-dx)
          : e.clientX > innerWidth / 2
            ? 1
            : -1),
    );
  };
  ui.onpointercancel = () => (down = null);
  window.addEventListener("keydown", (e) => {
    if (ui.hidden || $("sheet").open || e.target.tagName === "SELECT") return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      update(index + (e.key === "ArrowLeft" ? -1 : 1));
    }
  });
  return {
    open(volume) {
      let last = 0;
      try {
        last = Number(sessionStorage.getItem("amanverse.page")) || 0;
      } catch {}
      const chapter = [0, 1, 3, 2, 5, 6][volume];
      ui.hidden = false;
      $("paperText").hidden = innerWidth >= 610;
      update(
        (volume === 0 || spreads[last]?.[0] === chapter) && spreads[last]
          ? last
          : spreads.findIndex((s) => s[0] === chapter),
        false,
      );
      openTime = performance.now() / 1000;
    },
    draw(t) {
      if (ui.hidden) return;
      cam.aspect = innerWidth / innerHeight;
      cam.position.z = Math.max(2.95, 3.43 / cam.aspect);
      cam.updateProjectionMatrix();
      g.rotation.x = -0.124;
      g.scale.setScalar(0.25 + 0.75 * ease((t - openTime) / 0.56));
      page.visible = !!flip;
      if (flip) {
        let p = ease((t - flip.start) / 0.66);
        for (let i = 0; i < attr.count; i++) {
          const x = base[3 * i] + 0.5,
            r = flip.dir > 0 ? x : 1 - x,
            angle = pi * p + 0.28 * (1 - r) * Math.sin(pi * p);
          attr.setX(i, flip.dir * r * Math.cos(angle));
          attr.setZ(i, r * Math.sin(angle));
        }
        attr.needsUpdate = true;
        page.geometry.computeVertexNormals();
        if (p === 1) finish();
      }
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(scene, cam);
      renderer.autoClear = true;
    },
  };
}
