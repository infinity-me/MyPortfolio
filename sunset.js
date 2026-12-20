import { canvas, rand, tau } from "./shapes";
export function sunset(day = false) {
  const r = rand(2028);
  return canvas(3072, 1536, (c, w, h) => {
    let g = c.createLinearGradient(0, 0, 0, h);
    for (let [t, col] of day
      ? [
          [0, "#306abc"],
          [0.45, "#7dc3ed"],
          [0.73, "#f8efd4"],
          [1, "#afc8ce"],
        ]
      : [
          [0, "#161532"],
          [0.28, "#464185"],
          [0.48, "#bd6389"],
          [0.61, "#ff8663"],
          [0.7, "#ffb56b"],
          [1, "#514060"],
        ])
      g.addColorStop(t, col);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const x = 1630,
      y = day ? 472 : 830;
    g = c.createRadialGradient(x, y, 65, x, y, 750);
    g.addColorStop(0, day ? "#fffffbee" : "#ffcb74ee");
    g.addColorStop(0.42, day ? "#fff9ea55" : "#ff966355");
    g.addColorStop(1, "#ff825000");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 410; i++) {
      c.fillStyle = "rgba(255,232,197," + r() * (day ? 0 : 0.85) + ")";
      c.fillRect(r() * w, r() * 640, 3, 3);
    }
    c.fillStyle = "#ffedaa";
    c.beginPath();
    c.arc(x, y, 96, 0, tau);
    c.fill();
    for (let i = 0; i < 52; i++) {
      let px = r() * w,
        py = 260 + r() * 660,
        s = 35 + r() * 190;
      c.fillStyle =
        r() < 0.5
          ? day
            ? "#fffef96d"
            : "#ffb08937"
          : day
            ? "#eef7ff51"
            : "#49235935";
      c.beginPath();
      for (let j = 0; j < 12; j++) {
        c.ellipse(
          px + s * r() * 2,
          py - r() * 10,
          s * r(),
          s * 0.11 * r(),
          -0.04,
          0,
          tau,
        );
      }
      c.fill();
    }
    for (let k = 0; k < 4; k++) {
      let base = 980 + k * 132;
      for (let px = 0; px < w;) {
        let d = 30 + r() * (42 + k * 26),
          height = 50 + r() * 180 + k * r() * 230;
        if (Math.abs(px - x) < 180) height *= 0.52;
        let top = base - height;
        c.fillStyle = (
          day
            ? ["#b3bdcc", "#8ba3b7", "#63819c", "#475674"]
            : ["#b26375", "#794b72", "#42355d", "#252542"]
        )[k];
        c.fillRect(px, top, d, h - top);
        c.fillRect(px + d * 0.14, top - 13, d * 0.47, 15);
        if (r() < 0.35) {
          c.fillRect(px + d * 0.31, top - 70, 3, 70);
          c.fillStyle = "#ff7e60";
          c.fillRect(px + d * 0.31 - 2, top - 72, 7, 6);
        }
        for (let a = px + 9; a < px + d - 9; a += 12)
          for (let b = top + 10; b < base + 70; b += 18) {
            if (r() < 0.68) continue;
            c.fillStyle =
              r() < 0.65
                ? day
                  ? "#a4bfd699"
                  : "#ffb96599"
                : day
                  ? "#e2ffff88"
                  : "#b697ec88";
            c.fillRect(a, b, 6, 9);
          }
        px += d + 3;
      }
    }
  });
}
