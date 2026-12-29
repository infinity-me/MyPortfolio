import { emit, profile } from "./records";
import { projects } from "./projects";
import paths from "./social.json";
import { fx } from "./sound";
import { certificates, categories } from "./certificates";
export { certificates, categories };
const $ = (id) => document.getElementById(id),
  body = $("sheetBody"),
  sheet = $("sheet");
const external = ' target="_blank" rel="noopener noreferrer" ';
const svg = (key) =>
  '<svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  paths[key] +
  '"/></svg>';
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
