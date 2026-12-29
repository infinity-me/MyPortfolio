import { projects } from "../projects";
import { certificates } from "../certificates";
import social from "../social.json";
import icons from "../icons.json";
import { installMotion, reduced, reveal, slide } from "./motion";
import { projectBackdrop } from "./projectBackdrop";
import { connectPortal } from "../edgePortal";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const external = 'target="_blank" rel="noopener noreferrer"';
const icon = (name, cls = "") =>
  `<svg class="${cls}" aria-hidden="true"><use href="#${name}"/></svg>`;
const logo = (path) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${path}"/></svg>`;
const root = document.documentElement;
const themeButton = $(".theme");

function applyTheme(theme) {
  root.dataset.theme = theme;
  const dark = theme === "dark";
  themeButton.title = `Switch to ${dark ? "light" : "dark"} theme`;
  themeButton.setAttribute("aria-label", themeButton.title);
  $('meta[name="theme-color"]').content = dark ? "#151415" : "#d6431b";
}
applyTheme(root.dataset.theme);
themeButton.onclick = () => {
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  const update = () => applyTheme(theme);
  if (!document.startViewTransition || reduced.matches) update();
  else {
    // Use an expanding reveal with a fixed origin, even when scrolled below the hero.
    const rect = themeButton.getBoundingClientRect();
    root.style.setProperty(
      "--origin",
      `${rect.x + rect.width / 2}px ${rect.y + rect.height / 2}px`,
    );
    root.classList.add("switching-theme");
    const change = document.startViewTransition(update);
    change.finished.finally(() => root.classList.remove("switching-theme"));
  }
  try {
    localStorage.setItem("amanverse.theme", theme);
  } catch {}
};

const formatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});
function clock() {
  $(".local time").textContent = formatter.format(new Date());
}
clock();
setInterval(clock, 15000);
$(".year").textContent = new Date().getFullYear();

const links = [
  ["Github", "GitHub", "https://github.com/infinity-me"],
  [
    "Linkedin",
    "LinkedIn",
    "https://www.linkedin.com/in/maurya-aman-satyendra/",
  ],
  ["Whatsapp", "WhatsApp", "https://wa.me/916392708964"],
  ["Instagram", "Instagram", "https://www.instagram.com/me.aman_2005/"],
];
for (const group of $$(".socials")) {
  group.innerHTML = links
    .map(
      ([key, name, url]) =>
        `<a href="${url}" ${external} aria-label="${name}" title="${name}">${logo(social[key])}</a>`,
    )
    .join("");
}

// Reuse the footer details and offer web options even without a mail handler.
const contact = $("#contact-options");
const methods = $(".contact-methods");
const email = $(".address a").textContent.trim();
const phone = $('.foot-links a[href^="tel:"]');
const compose =
  "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(email);
methods.innerHTML = [
  ["Gmail", "Compose in Gmail", compose],
  ...links.filter(([key]) => key === "Whatsapp" || key === "Linkedin"),
]
  .map(
    ([key, label, url]) =>
      `<a href="${url}" ${external}>${logo(social[key])}${label}${icon("arrow", "out")}</a>`,
  )
  .join("");
const call = phone.cloneNode(true);
call.textContent = "Call " + phone.textContent;
call.insertAdjacentHTML(
  "afterbegin",
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a16 16 0 0 1-7-7l2-2Z"/></svg>',
);
call.insertAdjacentHTML("beforeend", icon("arrow", "out"));
methods.append(call);
methods.before($("footer .address").cloneNode(true));
for (const address of $$(".address")) {
  const field = address.querySelector("a");
  const message = address.querySelector("output");
  let copyTimer;
  address.querySelector(".copy").onclick = async () => {
    clearTimeout(copyTimer);
    try {
      await navigator.clipboard.writeText(email);
      message.textContent = "Email copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(field);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      message.textContent = "Select Copy to save the address";
    }
    copyTimer = setTimeout(() => (message.textContent = ""), 2600);
  };
}

const tools = [
  ["React", "React"],
  ["Nextdotjs", "Next.js"],
  ["Typescript", "TypeScript"],
  ["Kotlin", "Kotlin"],
  ["Nodedotjs", "Node.js"],
  ["Python", "Python"],
  ["Postgresql", "PostgreSQL"],
  ["Threedotjs", "Three.js"],
  ["Android", "Android"],
  ["Fastapi", "FastAPI"],
];
const belt = tools
  .map(([id, label]) => `<span>${logo(icons[id])}${label}</span>`)
  .join("");
$(".track").innerHTML =
  `<div>${belt}</div><div aria-hidden="true">${belt}</div>`;

// The project IDs are the same as the seven doors in the 3D world.
const work = [
  [
    3,
    "businnex",
    ["Desktop", "Web", "AI"],
    "Retail",
    "A slow connection shouldn’t stop a checkout. I used SQLite for local billing on Windows and built two-way sync with the cloud. Store owners can hold carts, track expiring stock and follow customer balances.",
  ],
  [
    5,
    "qyro",
    ["Web", "AI"],
    "Multiplayer",
    "I’m building a tournament engine that keeps scores and bracket updates in sync with Socket.io. The question generator uses Groq, while ELO ratings track how each player performs over time.",
  ],
  [
    4,
    "notes",
    ["Mobile", "Desktop"],
    "Productivity",
    "I built local full-text search so people can find an old note without a network connection. Native Kotlin modules connect biometric unlock and Android Autofill to the React Native interface.",
  ],
  [
    1,
    "dera",
    ["Mobile"],
    "Android",
    "Flatmates rarely split every bill the same way. I built six ways to divide expenses and a settlement tool that works out who owes whom. Room keeps entries on the device and Supabase syncs shared records.",
  ],
  [
    0,
    "school",
    ["Web", "AI"],
    "skpsps.in",
    "I moved the school’s existing student records out of a legacy database. Over 60 API endpoints now serve separate views for staff, students and administrators, from the admissions desk to printable fee receipts.",
  ],
  [
    6,
    "cortex",
    ["Web", "AI"],
    "Recruitment",
    "I’m building a candidate search tool that looks for evidence of skills beyond repeated keywords. Qdrant retrieves related profiles and an interview agent adapts its next question to the last answer.",
  ],
  [
    2,
    "safarnama",
    ["Web", "Mobile"],
    "Travel",
    "A group trip starts with a route and a limited number of seats. I connected itineraries, registrations and reviews to one database, then built an Android app so trip leaders could manage bookings on the move.",
  ],
].map(([id, cover, tags, field, story]) => {
  const [name] = projects[id];
  return { id, name, cover: "/work/" + cover + ".webp", tags, field, story };
});

const menu = $("#menu"),
  viewer = $("#viewer"),
  panel = $(".viewer-body");
const menuButton = $(".hamburger");
menuButton.onclick = () => menu.showModal();
async function dismiss(dialog) {
  if (!dialog.open || dialog.classList.contains("closing")) return;
  dialog.classList.add("closing");
  if (!reduced.matches)
    await Promise.allSettled(dialog.getAnimations().map((a) => a.finished));
  dialog.close();
  dialog.classList.remove("closing");
}
for (const dialog of [menu, viewer, contact]) {
  dialog.querySelector(".close").onclick = () => dismiss(dialog);
  dialog.oncancel = (e) => {
    e.preventDefault();
    dismiss(dialog);
  };
  dialog.onclick = (e) => {
    if (e.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (
      e.clientX < left ||
      e.clientX > right ||
      e.clientY < top ||
      e.clientY > bottom
    )
      dismiss(dialog);
  };
}
for (const trigger of $$('[aria-controls="contact-options"]')) {
  trigger.onclick = async (e) => {
    e.preventDefault();
    if (menu.open) await dismiss(menu);
    contact.querySelector("output").textContent = "";
    contact.showModal();
    contact.scrollTop = 0;
  };
}
for (const link of $$('#menu a[href^="#"]:not([aria-haspopup])'))
  link.onclick = async (e) => {
    e.preventDefault();
    await dismiss(menu);
    const target = $(link.hash);
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    target.scrollIntoView();
  };

function show(content, kind, navigation = "") {
  viewer.dataset.type = kind;
  panel.innerHTML = content;
  viewer.querySelector(".project-nav").innerHTML = navigation;
  if (!viewer.open) viewer.showModal();
  else {
    viewer.querySelector(".close").focus({ preventScroll: true });
    slide(panel, "x");
  }
  panel.scrollTop = 0;
}
const destination = (url, label) =>
  `<a class="line-link" href="${url}" ${external}>${label}${icon("arrow")}</a>`;
// SKP's public site is unavailable. Use the repository and the school-issued record.
const additionalLinks = new Map([
  [0, ["Repository", "https://github.com/infinity-me/SKP-SPS"]],
  [
    3,
    [
      "Desktop releases",
      "https://github.com/infinity-me/businnex-releases/releases",
    ],
  ],
  [6, ["Repository", "https://github.com/infinity-me/CortexxHire"]],
]);
function project(id) {
  const [name, kind, desc, stack, url, more] = projects[id];
  const current = work.find((entry) => entry.id === id);
  const extra = more || additionalLinks.get(id);
  const primary =
    id === 0
      ? '<button class="line-link" data-cert="3">Internship certificate ' +
        icon("arrow") +
        "</button>"
      : destination(url, "Visit project");
  const list = visible.includes(current) && visible.length > 1 ? visible : work;
  const index = list.indexOf(current);
  const previous = list[(index + list.length - 1) % list.length];
  const next = list[(index + 1) % list.length];
  show(
    `<img class="spread" src="${current.cover}" alt="">
    <div class="viewer-copy"><span class="tag">${kind}</span>
    <h2 id="viewer-title">${name}</h2>
    <p class="lead">${desc}</p><p>${current.story}</p>
    <ul class="stack">${stack
      .split(" · ")
      .map((t) => `<li>${t}</li>`)
      .join("")}</ul>
    <div class="destinations">${primary}${extra ? destination(extra[1], extra[0]) : ""}</div></div>`,
    "project",
    `<button class="previous" data-project="${previous.id}" aria-label="Previous project, ${previous.name}">
      <span aria-hidden="true">←</span><b><small>Previous</small>${previous.name}</b>
    </button>
    <span class="project-number">${index + 1} / ${list.length}</span>
    <button class="next" data-project="${next.id}" aria-label="Next project, ${next.name}">
      <b><small>Next</small>${next.name}</b><span aria-hidden="true">→</span>
    </button>`,
  );
}
viewer.addEventListener("keydown", (event) => {
  if (
    viewer.dataset.type !== "project" ||
    event.altKey ||
    event.metaKey ||
    event.ctrlKey
  )
    return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  viewer
    .querySelector(event.key === "ArrowLeft" ? ".previous" : ".next")
    .click();
});
function certificate(id, fromSchool = false) {
  const c = certificates[id],
    next = (id + 1) % certificates.length;
  show(
    `<div class="viewer-copy"><span class="tag">${c.honor}</span>
    <h2 id="viewer-title">${c.title}</h2>
    <p>${[c.issuer, c.date].filter(Boolean).join(" · ")}</p>
    <a class="document" href="${c.image}" ${external} aria-label="View full size certificate"><img src="${c.image}" alt="${c.title} certificate"></a>
    <p>${c.summary}</p>${destination(c.url, "View original")}
    ${fromSchool ? '<button class="next" data-project="0">← Back to SKP School Suite</button>' : `<button class="next" data-cert="${next}">Next certificate <b>${next + 1} / ${certificates.length} →</b></button>`}</div>`,
    "certificate",
  );
}
document.addEventListener("click", (e) => {
  const button = e.target.closest("[data-project],[data-cert]");
  if (!button) return;
  if (button.hasAttribute("data-project"))
    project(Number(button.dataset.project));
  else
    certificate(Number(button.dataset.cert), !!button.closest(".destinations"));
});

let visible = work;
const cards = $(".project-grid");
function renderWork(filter = "All") {
  visible = work.filter(
    (item) => filter === "All" || item.tags.includes(filter),
  );
  cards.classList.toggle("full", filter === "All");
  cards.innerHTML = visible
    .map(
      ({ id, name, cover, field }) => `
    <article class="project reveal">
      <button data-project="${id}" data-tilt aria-haspopup="dialog" aria-label="View project, ${name}">
        <span class="crop"><img alt="" src="${cover}" width="618" height="618" loading="lazy" decoding="async"><span class="peek">${icon("arrow")}</span></span>
        <span class="caption">${icon("star", "spark")}${name}<span>/ ${field}</span></span>
      </button>
    </article>`,
    )
    .join("");
  $("#count").textContent =
    visible.length + (visible.length === 1 ? " project" : " projects");
  cards.querySelectorAll(".reveal").forEach(reveal);
}
const filters = $$(".filters button");
for (const button of filters)
  button.onclick = () => {
    if (button.getAttribute("aria-pressed") === "true") return;
    for (const tab of filters)
      tab.setAttribute("aria-pressed", String(tab === button));
    renderWork(button.textContent);
  };
$(".certs").innerHTML = certificates
  .map(
    (c) => `
  <button data-cert="${c.i}" aria-haspopup="dialog" class="certificate reveal">
    <span class="crop"><img src="${c.thumb}" alt="" loading="lazy"></span>
    <span><strong>${c.title}</strong><small>${c.honor}</small></span>${icon("arrow", "out")}
  </button>`,
  )
  .join("");
installMotion();
renderWork();
projectBackdrop($("#work"), reduced);
connectPortal();
// Land in the footer before the incoming page is captured for the bubble reveal.
if (location.hash === "#end") $("#end").scrollIntoView({ behavior: "instant" });
