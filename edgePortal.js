// A pull must start at the edge. Rewinding the studio or landing at the
// footer in one long swipe should never carry the visitor to another page.
export function connectPortal(atStudioHome) {
  const studio = Boolean(atStudioHome);
  const direction = studio ? -1 : 1;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const edge = () =>
    studio
      ? atStudioHome()
      : innerHeight + scrollY >= document.documentElement.scrollHeight - 2 &&
        !document.querySelector("dialog[open]");
  const bubble = document.createElement("div");
  bubble.className = "edge-bubble";
  bubble.setAttribute("aria-hidden", "true");
  bubble.innerHTML = `<span>${studio ? "↑ Professional" : "3D World ↓"}</span>`;
  document.body.append(bubble);

  let pull = 0,
    finger,
    timer,
    leaving = false,
    lastMove = -Infinity;
  const key = "amanverse.edge";
  let settling = false;
  try {
    // Discard any wheel momentum still arriving from the previous page.
    settling = Date.now() - Number(sessionStorage.getItem(key)) < 3000;
    sessionStorage.removeItem(key);
  } catch {}
  if (settling) setTimeout(() => (settling = false), 530);

  function show(value) {
    pull = Math.min(1, Math.max(0, value));
    bubble.style.setProperty("--pull", pull);
    bubble.classList.toggle("charging", pull > 0);
  }
  function cancel() {
    if (leaving) return;
    clearTimeout(timer);
    finger = null;
    if (pull) show(0);
  }
  function pop() {
    if (leaving || !edge()) return cancel();
    leaving = true;
    bubble.classList.add("popping");
    if (!reduced.matches) {
      for (let i = 0; i < 14; i++) {
        const drop = document.createElement("i");
        drop.style.setProperty("--angle", `${(i * 360) / 14}deg`);
        drop.style.setProperty("--distance", `${88 + (i % 3) * 42}px`);
        bubble.append(drop);
      }
    }
    timer = setTimeout(
      () => {
        try {
          sessionStorage.setItem(key, Date.now());
        } catch {}
        location.assign(studio ? "/professional/#end" : "/");
      },
      reduced.matches ? 0 : 470,
    );
  }

  addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || e.metaKey || Math.abs(e.deltaX) > Math.abs(e.deltaY))
        return;
      const now = performance.now();
      const delta = e.deltaY * direction;
      if (!leaving && !(settling && delta < 0)) {
        if (delta <= 0 || !edge()) {
          cancel();
          lastMove = now;
          return;
        }
        // Ignore the tail of the gesture that reached the boundary. Wait
        // for a new gesture even if a trackpad is sending large deltas.
        if (!pull && now - lastMove < 150) {
          lastMove = now;
          return;
        }
      }
      // The professional page uses native scrolling and CSS overscroll limits.
      // Only the studio has a second wheel handler (the cinematic camera).
      if (studio) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      if (leaving || delta <= 0) return;
      clearTimeout(timer);
      const pixels =
        delta * (e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? innerHeight : 1);
      // A single fling or a large wheel setting cannot pop the bubble.
      show(pull + Math.min(155, pixels) / 660);
      if (pull === 1) pop();
      else timer = setTimeout(cancel, 1200);
    },
    { capture: true, passive: !studio },
  );

  addEventListener(
    "touchstart",
    (e) => {
      if (leaving) return;
      cancel();
      if (e.touches.length === 1 && edge()) finger = e.touches[0];
    },
    { passive: true },
  );
  addEventListener(
    "touchmove",
    (e) => {
      if (!finger || leaving) return;
      if (e.touches.length !== 1 || !edge()) return cancel();
      const dx = finger.clientX - e.touches[0].clientX;
      const dy = (finger.clientY - e.touches[0].clientY) * direction;
      if (Math.hypot(dx, dy) < 6 && !pull) return;
      if (dy <= 0 || Math.abs(dx) > dy) return cancel();
      if (studio && e.cancelable) e.preventDefault();
      show(dy / Math.min(235, Math.max(135, innerHeight * 0.31)));
    },
    { passive: !studio },
  );
  addEventListener("touchend", () => {
    if (finger && pull === 1) pop();
    else cancel();
  });
  addEventListener("touchcancel", cancel);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !leaving) cancel();
  });
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    leaving = false;
    cancel();
    bubble.classList.remove("popping");
    bubble.querySelectorAll("i").forEach((drop) => drop.remove());
  });
}
