import { createSky } from "./skyRenderer";

const accents = [
  "#ed6830",
  "#328afd",
  "#ff5827",
  "#ff4a09",
  "#ffaa17",
  "#a260ff",
  "#00b79c",
];

// Only the visible part of the project gallery needs a running animation.
export function projectBackdrop(section, reduced) {
  let canvas = section.querySelector("canvas");
  let send,
    visible = false,
    pointFrame = 0;
  const root = document.documentElement;

  function size() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (width && height)
      send({ size: { width, height, ratio: devicePixelRatio } });
  }
  const resize = new ResizeObserver(size);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !send) {
      send = renderer();
      resize.observe(canvas);
    }
    sync();
  });
  function sync() {
    if (!send) return;
    send({
      state: {
        active:
          visible &&
          !document.hidden &&
          !document.querySelector("dialog[open]"),
        night: root.dataset.theme === "dark",
        still: reduced.matches,
      },
    });
  }
  function renderer() {
    if (window.Worker && canvas.transferControlToOffscreen) {
      let worker;
      try {
        worker = new Worker(new URL("./sky.worker.js", import.meta.url), {
          type: "module",
        });
        const surface = canvas.transferControlToOffscreen();
        worker.onerror = () => {
          // A transferred canvas cannot regain a main-thread drawing context.
          worker.terminate();
          view.disconnect();
          resize.disconnect();
          const copy = canvas.cloneNode(false);
          canvas.replaceWith(copy);
          canvas = copy;
          send = createSky(copy);
          resize.observe(copy);
          view.observe(copy);
          sync();
        };
        worker.postMessage({ surface }, [surface]);
        return (data) => worker.postMessage(data);
      } catch {
        worker?.terminate();
      }
    }
    return createSky(canvas);
  }
  view.observe(canvas);
  const changes = new MutationObserver(sync);
  changes.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  for (const dialog of document.querySelectorAll("dialog"))
    changes.observe(dialog, { attributes: true, attributeFilter: ["open"] });
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);

  // Coalesce fast pointer devices. Scrolling alone never needs a layout read.
  function point(event, tap = false) {
    if (!send) return;
    const box = canvas.getBoundingClientRect();
    const id = event.target.closest("[data-project]")?.dataset.project;
    send({
      tap,
      point: {
        x: event.clientX - box.left,
        y: event.clientY - box.top,
        color: accents[id] || "#ff5b18",
      },
    });
  }
  section.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      cancelAnimationFrame(pointFrame);
      pointFrame = requestAnimationFrame(() => point(event));
    },
    { passive: true },
  );
  section.addEventListener("pointerleave", () => {
    cancelAnimationFrame(pointFrame);
    send?.({ leave: true });
  });
  section.addEventListener("click", (event) => {
    if (event.detail) point(event, true);
  });
}
