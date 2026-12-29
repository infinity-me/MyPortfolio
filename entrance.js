const root = document.documentElement;
const studio = document.body.dataset.mode === "studio";
const current = studio ? "studio" : "professional";
const navigation = performance.getEntriesByType("navigation")[0]?.type;
const preference = "amanverse.view";
let saved;
try {
  saved = localStorage.getItem(preference);
} catch {}
const internal = document.referrer.startsWith(location.origin + "/");
const refresh = navigation === "reload";
const choosing =
  refresh || (!saved && !internal && navigation !== "back_forward");

function remember(view) {
  try {
    localStorage.setItem(preference, view);
  } catch {}
}

async function enter() {
  // Keep the 3D engine and its assets out of the chooser and professional view.
  if (studio) await import("./src.js");
  else await import("./professional/main.js");
  root.removeAttribute("data-starting");
  remember(current);
}

function choose() {
  const gate = document.createElement("dialog");
  gate.id = "entrance";
  gate.setAttribute("aria-labelledby", "entryTitle");
  const arrow =
    '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 27 27 5M6 5h21v21"/></svg>';
  gate.innerHTML = `
    <div class="entry-head">
      <span class="entry-brand"><svg viewBox="0 0 48 34" fill="currentColor" aria-hidden="true"><path d="M0 32 17 2h7L7 32zm12 0L29 2h4l15 30h-8L30.7 13 20 32zm13 0 5.4-10 5 10Z"/></svg>Maurya Aman Satyendra</span>
      <span id="entryTitle" autofocus tabindex="-1" aria-live="polite">Choose your experience</span>
    </div>
    <button type="button" data-view="studio" aria-label="Enter 3D World">
      <span class="entry-orbit" aria-hidden="true"><img src="/work/planet.jpg" alt="" fetchpriority="high"></span>
      <span class="entry-copy">
        <span class="entry-index">01 <i></i> AMANVERSE</span>
        <strong>3D World</strong>
        <span class="entry-info">Explore my projects in a playable world.</span>
      </span>
      <span class="entry-arrow">${arrow}</span>
    </button>
    <button type="button" data-view="professional" aria-label="Open professional portfolio">
      <span class="entry-grid" aria-hidden="true"></span>
      <span class="entry-portrait" aria-hidden="true"><img src="/work/aman.webp" alt="" fetchpriority="high"></span>
      <span class="entry-copy">
        <span class="entry-index">02 <i></i> PORTFOLIO</span>
        <strong>Professional</strong>
        <span class="entry-info">Browse my work, experience and résumé.</span>
      </span>
      <span class="entry-arrow">${arrow}</span>
    </button>
    <span class="entry-axis" aria-hidden="true"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4"><path d="M32 4v56M4 32h56M12 12l40 40m0-40L12 52M6 21l52 22M21 6l22 52M6 43l52-22M21 58 43 6"/></svg></span>`;
  document.body.append(gate);
  gate.oncancel = (e) => e.preventDefault();
  gate.showModal();
  const title = gate.querySelector("#entryTitle");
  const views = [...gate.querySelectorAll("[data-view]")];
  gate.addEventListener("keydown", (e) => {
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      views[Number(["ArrowDown", "ArrowRight"].includes(e.key))].focus();
    }
  });
  for (const view of views)
    view.onclick = async () => {
      if (gate.dataset.selected) return;
      const target = view.dataset.view;
      gate.dataset.selected = target;
      title.textContent =
        target === "studio" ? "Entering AMANVERSE…" : "Opening portfolio…";
      remember(target);
      if (target !== current) {
        location.replace(target === "studio" ? "/" : "/professional/");
        return;
      }
      if (location.hash === "#end")
        history.replaceState(null, "", location.pathname + location.search);
      if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" });
      try {
        await enter();
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          await gate.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 340,
            easing: "ease-out",
          }).finished;
        gate.close();
        gate.remove();
      } catch (error) {
        console.error(error);
        delete gate.dataset.selected;
        title.textContent = "Unable to open this view. Try the other option.";
      }
    };
}
if (choosing) choose();
else if (
  studio &&
  !internal &&
  navigation === "navigate" &&
  !location.hash &&
  !location.search &&
  saved === "professional"
) {
  location.replace("/professional/");
} else enter();
