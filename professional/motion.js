export const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const pointer = matchMedia("(hover:hover) and (pointer:fine)");
const ease = "cubic-bezier(.22,1,.32,1)";
export function slide(el, axis = "y") {
  if (reduced.matches) return;
  const from =
    axis === "y" ? "translateY(34px) scaleY(.96)" : "translateX(46px)";
  el.animate(
    [
      { opacity: 0, transform: from },
      { opacity: 1, transform: "none" },
    ],
    { duration: 640, easing: ease },
  );
}
const observer = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries)
      if (isIntersecting) {
        observer.unobserve(target);
        slide(target);
      }
  },
  { rootMargin: "0px 0px -4% 0px" },
);
export function reveal(el) {
  if (!reduced.matches) observer.observe(el);
}

function letters(element) {
  const label = element.textContent;
  element.setAttribute("aria-label", label);
  element.replaceChildren(
    ...Array.from(label, (char, i) => {
      const span = document.createElement("span");
      span.setAttribute("aria-hidden", "true");
      span.textContent = char === " " ? "\u00a0" : char;
      span.dataset.char = span.textContent;
      span.style.setProperty("--i", i);
      return span;
    }),
  );
}
// Deform only the glyph under the pointer. Neighbours never have to reflow.
function elasticName() {
  for (const row of document.querySelectorAll("#name > span")) {
    const label = row.textContent;
    row.setAttribute("aria-hidden", "true");
    row.replaceChildren(
      ...Array.from(label, (character) => {
        if (character === " ") return document.createTextNode(" ");
        const glyph = document.createElement("b");
        glyph.textContent = character;
        glyph.onpointerenter = ({ pointerType }) => {
          if (pointerType === "touch" || reduced.matches || !pointer.matches)
            return;
          glyph.getAnimations().forEach((a) => a.cancel());
          glyph.animate(
            [
              { transform: "none" },
              { transform: "translateY(-.056em) scale(.9,1.13)" },
              { transform: "scale(1.04,.95)" },
              { transform: "scale(.98,1.025)" },
              { transform: "none" },
            ],
            { duration: 590, easing: "ease-out" },
          );
        };
        return glyph;
      }),
    );
  }
}
function hoverTilt() {
  let active, frame;
  const clear = () => {
    cancelAnimationFrame(frame);
    if (!active) return;
    active.style.removeProperty("transform");
    active.classList.remove("tracking");
    active = null;
  };
  document.addEventListener(
    "pointermove",
    (event) => {
      if (reduced.matches || !pointer.matches || event.pointerType === "touch")
        return;
      const el = event.target.closest("[data-tilt]");
      if (el !== active) clear();
      if (!el) return;
      active = el;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // Measure the untransformed wrapper, so the rotation never feeds back into itself.
        const box = el.parentElement.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        el.classList.add("tracking");
        el.style.transform = `perspective(950px) translate3d(${x * 6}px,${y * 6}px,0) rotateX(${-y * 8}deg) rotateY(${x * 9}deg) scale(1.018)`;
      });
    },
    { passive: true },
  );
  document.addEventListener("pointerout", (e) => {
    if (active && !active.contains(e.relatedTarget)) clear();
  });
  window.addEventListener("blur", clear);
  reduced.addEventListener("change", clear);
}
export function installMotion() {
  elasticName();
  document.querySelectorAll("[data-roll]").forEach(letters);
  document.querySelectorAll(".reveal").forEach(reveal);
  hoverTilt();
  const hero = document.querySelector(".hero"),
    actions = document.querySelector(".actions");
  new IntersectionObserver(
    ([entry]) => {
      actions.classList.toggle("floating", !entry.isIntersecting);
    },
    { rootMargin: "120px 0px 0px 0px" },
  ).observe(document.querySelector(".mast"));
  const picture = document.querySelector(".portrait img");
  hero.addEventListener(
    "pointermove",
    (e) => {
      if (!pointer.matches || reduced.matches || e.pointerType === "touch")
        return;
      picture.style.translate = `${(e.clientX / innerWidth - 0.5) * 18}px ${(e.clientY / innerHeight - 0.5) * 7}px`;
    },
    { passive: true },
  );
  hero.addEventListener("pointerleave", () =>
    picture.style.removeProperty("translate"),
  );
}
