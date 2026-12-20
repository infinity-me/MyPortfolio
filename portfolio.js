import { emit, profile } from "./records";
import { projects } from "./projects";
import paths from "./social.json";
import { fx } from "./sound";
const ids = [
  "1Nu_0IiSoCeXiN_9yZyLcoFvyWUpJTLCM",
  "1uKUjviwyS4M0WmVECEV2Ys0Q9Rt25QlI",
  "10aTmXeR4Nqb0iVEfLpVEylzPAPhaXAh-",
  "1N13XpdZInQ6irq0vTE5Pasi_k4lYEU8Y",
  "1mKVoub0Lor8fDjzELpEY34LJTs1Ab2EF",
  "1pQG6JDpWWD4FLUiZCaYCCE2XG2IfwWSl",
];
export const categories = [
  "Awards and Recognition",
  "Hackathons and Competitions",
  "Internships and Professional Experience",
];
export const certificates = [
  [
    "Ideathon 2026",
    "CSJM Innovation Foundation · CSJMU, Kanpur",
    "25 April 2026",
    "3rd Prize · Certificate of Appreciation",
    "Recognized for the pitch at the university’s innovation and entrepreneurship challenge.",
    0,
  ],
  [
    "उद्यमिता प्रोत्साहन सम्मान",
    "CSJMU, Kanpur · Swadeshi Jagran Manch",
    "",
    "Udyamita Protsahan Samman · प्रशस्ति-पत्र",
    "Recognition for original ideas, an entrepreneurial approach and creative problem-solving.",
    0,
  ],
  [
    "Evolothon 1.0",
    "Evolotek",
    "5 July 2026",
    "Certificate of Participation",
    "Represented Team Samarpan at the innovation and technology hackathon at Atal Bihari Vajpayee Scientific Convention Center, Lucknow.",
    1,
  ],
  [
    "SKP Sainik Public School",
    "SKP Sainik Public School, Deoria",
    "5 December 2025 – 5 July 2026",
    "Certificate of Internship",
    "As a full-stack web development intern, I designed, built, deployed and maintained the school website.",
    2,
  ],
  [
    "CSJMU × IBM BOB Hacks ’26",
    "CSJMU, Kanpur · IBM",
    "25–31 July 2026",
    "Certificate of Participation",
    "Participated in the preliminary round of the AI hackathon with Team Samarpan.",
    1,
  ],
  [
    "KnowledgeBlitz",
    "KnowledgeBlitz",
    "1–31 August 2025",
    "Certificate of Completion",
    "Completed a four-week virtual internship in core JavaScript and object-oriented programming.",
    2,
  ],
].map(([title, issuer, date, honor, summary, group], i) => ({
  title,
  issuer,
  date,
  honor,
  summary,
  group,
  i,
  url: "https://drive.google.com/file/d/" + ids[i] + "/view?usp=sharing",
  thumb: "/certificates/thumb" + i + ".webp",
  image: "/certificates/" + i + (i === 5 ? ".png" : ".webp"),
}));
const $ = (id) => document.getElementById(id),
  body = $("sheetBody"),
  sheet = $("sheet");
const external = ' target="_blank" rel="noopener noreferrer" ';
const svg = (key) =>
  '<svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  paths[key] +
  '"/></svg>';
paths.Linkedin =
  "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V8.99h3.42v1.56h.05a3.75 3.75 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.29zM5.32 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.1 20.45H3.54V8.99H7.1zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z";
paths.Phone =
  "M6.6 10.8a15.15 15.15 0 006.6 6.6l2.2-2.2a1 1 0 011-.24c1.1.37 2.3.56 3.6.56a1 1 0 011 1V20a1 1 0 01-1 1C10.6 21 3 13.4 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.19 2.47.57 3.6a1 1 0 01-.25 1z";
paths.Copy = "M8 7h13v15H8zm2 2v11h9V9zM3 2h13v3H5v11H3z";
export function display(type, title, html) {
  sheet.className = type;
  body.innerHTML =
    '<small>AMANVERSE</small><h2 id="sheetTitle">' + title + "</h2>" + html;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
  sheet.querySelector(".close").focus({ preventScroll: true });
}
export function contact(source) {
  const link = (name, url, label, title = label) =>
    '<a title="' +
    title +
    '" aria-label="' +
    title +
    '" href="' +
    url +
    '" ' +
    (url.startsWith("https") ? external : "") +
    ">" +
    svg(name) +
    label +
    "</a>";
  const row = (name, url, label, title, copy) =>
    '<div class="contactLine">' +
    link(name, url, label, title) +
    '<button aria-label="Copy ' +
    copy +
    '" title="Copy ' +
    copy +
    '" data-value="' +
    label +
    '">' +
    svg("Copy") +
    "</button></div>";
  display(
    "contact",
    "Let’s talk",
    (source === "cosmic"
      ? "<p>Great things begin with a conversation.</p>"
      : "<p>Have an idea, opportunity, or something interesting in mind? I'd love to hear from you.</p>") +
      row(
        "Gmail",
        "mailto:mauryaman2005@gmail.com",
        "mauryaman2005@gmail.com",
        "Email Maurya Aman Satyendra",
        "email",
      ) +
      row(
        "Whatsapp",
        "https://wa.me/916392708964",
        "+91 63927 08964",
        "Chat on WhatsApp",
        "phone",
      ) +
      '<div class="socials">' +
      link("Phone", "tel:+916392708964", "Call", "Call Aman") +
      link(
        "Linkedin",
        "https://www.linkedin.com/in/maurya-aman-satyendra/",
        "LinkedIn",
      ) +
      link(
        "Instagram",
        "https://www.instagram.com/me.aman_2005/",
        "Instagram",
      ) +
      link("Github", "https://github.com/infinity-me", "GitHub") +
      '</div><output aria-live="polite"></output>',
  );
  const result = body.querySelector("output");
  body.querySelectorAll("[data-value]").forEach(
    (el) =>
      (el.onclick = async () => {
        try {
          await navigator.clipboard.writeText(el.dataset.value);
          result.textContent = "Copied ✓";
        } catch {
          let range = document.createRange();
          range.selectNodeContents(el.previousElementSibling);
          getSelection().removeAllRanges();
          getSelection().addRange(range);
          result.textContent = "Selected · copy with Ctrl/Cmd + C";
        }
        setTimeout(() => (result.textContent = ""), 2300);
      }),
  );
}
export function inspect(i, back) {
  const c = certificates[i];
  fx("award");
  display(
    "inspect",
    c.title,
    `<div class="viewport"><img draggable="false" alt="${c.title} · ${c.honor}" src="${c.image}"></div>
 <div class="tools"><button aria-label="Zoom out">−</button><button aria-label="Zoom in">+</button><button aria-label="Rotate clockwise">↻</button><button>Fit</button><a ${external}href="${c.url}">View original certificate ↗</a></div>
 <b>${c.honor}</b><p>${[c.issuer, c.date].filter(Boolean).join(" · ")}<br>${c.summary}</p>${back ? '<button id="prevSheet">← Quick portfolio</button>' : ""}`,
  );
  let angle = 0,
    x = 0,
    y = 0,
    s = 1,
    distance = 0;
  const fingers = new Map();
  function gap() {
    const [a, b] = fingers.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  const view = body.querySelector(".viewport"),
    img = view.firstChild;
  function draw() {
    img.style.transform =
      "translate(" +
      x +
      "px," +
      y +
      "px) rotate(" +
      angle +
      "deg) scale(" +
      s +
      ")";
  }
  function zoom(k) {
    s = Math.max(0.35, Math.min(7, s * k));
    draw();
  }
  view.onwheel = (e) => {
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * 0.0015));
  };
  view.onpointerdown = (e) => {
    view.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size === 2) distance = gap();
  };
  view.onpointermove = (e) => {
    const finger = fingers.get(e.pointerId);
    if (!finger) return;
    x += (e.clientX - finger.x) / fingers.size;
    y += (e.clientY - finger.y) / fingers.size;
    finger.x = e.clientX;
    finger.y = e.clientY;
    if (fingers.size === 2) {
      const next = gap();
      zoom(next / Math.max(1, distance));
      distance = next;
    } else draw();
  };
  view.onlostpointercapture = (e) => fingers.delete(e.pointerId);
  const actions = [
    () => zoom(0.77),
    () => zoom(1.3),
    () => {
      angle += 90;
      draw();
    },
    () => {
      angle = x = y = 0;
      s = 1;
      draw();
    },
  ];
  body
    .querySelectorAll(".tools button")
    .forEach((b, k) => (b.onclick = actions[k]));
  if (back) $("prevSheet").onclick = back;
}
export function quick(seen, onHall) {
  display(
    "quick",
    "Maurya Aman Satyendra",
    '<p>Full-stack, Android & AI systems developer in Kanpur, India. B.Tech in computer science at UIET, CSJMU · 2028.</p><a href="/resume.pdf" target="_blank">Résumé ↗</a>　<button id="quickTalk">Contact ↗</button>' +
      (document.body.dataset.mode === "studio"
        ? '<h3>In the studio</h3><div class="choices"><button data-room="book">Read the Book of Aman</button><button data-room="rest">Rest on the sofa</button><button data-room="gallery">Walk to the gallery</button><button data-room="robot">Meet A.M.I.</button></div>'
        : "") +
      "<h3>Project journal</h3>" +
      projects
        .map(
          ([name, kind, desc, stack, url, more], i) =>
            `<details><summary>${name}<span>${[0, 1, 2].filter((n) => seen.has(i + "-" + n)).length} / 3 explored</span></summary><p>${kind} · ${desc}</p><p>${stack}</p><a href="${url}" ${external}>Visit project ↗</a> ${more ? '<a href="' + more[1] + '" ' + external + ">" + more[0] + " ↗</a>" : ""} ${document.body.dataset.mode === "studio" ? '<button data-world="' + i + '">Explore project world →</button>' : ""}</details>`,
        )
        .join("") +
      '<h3>Explorer’s Collection</h3><button id="openCollection">View discoveries · ' +
      Object.keys(profile.achievements).length +
      ' / 20</button><h3>Hall of Achievements</h3><button id="visitHall">Enter gallery →</button>' +
      categories
        .map(
          (label, j) =>
            "<h4>" +
            label +
            "</h4>" +
            certificates
              .filter((c) => c.group === j)
              .map(
                (c) =>
                  `<button data-c="${c.i}"><img src="${c.thumb}" alt="">${seen.has("7-" + c.i) ? "✓ " : ""}${c.title} ↗</button>`,
              )
              .join(""),
        )
        .join(""),
  );
  body.querySelectorAll("[data-room]").forEach(
    (b) =>
      (b.onclick = () => {
        sheet.close();
        emit("roomChoice", b.dataset.room);
      }),
  );
  body.querySelectorAll("[data-world]").forEach(
    (b) =>
      (b.onclick = () => {
        sheet.close();
        emit("quickWorld", Number(b.dataset.world));
      }),
  );
  $("openCollection").onclick = () => emit("collection", "All");
  $("quickTalk").onclick = contact;
  $("visitHall").onclick = () => {
    sheet.close();
    onHall();
  };
  body
    .querySelectorAll("[data-c]")
    .forEach(
      (b) =>
        (b.onclick = () => inspect(+b.dataset.c, () => quick(seen, onHall))),
    );
}
export function skill(title, desc) {
  display("skill", title, "<p>" + desc + "</p>");
}
