// Draw only the sticky viewport, even when all seven projects are visible.
export function projectBackdrop(section, reduced) {
  const canvas = section.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const colors = ["#ff5b18", "#ff3183", "#7045ee"];
  const accents = [
    "#ed6830",
    "#328afd",
    "#ff5827",
    "#ff4a09",
    "#ffaa17",
    "#a260ff",
    "#00b79c",
  ];
  const cursor = { x: 0, y: 0, tx: 0, ty: 0, strength: 0, inside: false };
  const waves = [];
  const tau = 2 * Math.PI;
  let width = 0,
    height = 0,
    frame = 0,
    visible = false,
    previous = 0,
    phase = 0;
  let tint = colors[0];
  const dark = () => document.documentElement.dataset.theme === "dark";

  function wake() {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = Math.min(
      devicePixelRatio,
      1.6,
      Math.sqrt(1600000 / (width * height)),
    );
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    cursor.x = cursor.tx = width / 2;
    cursor.y = cursor.ty = height / 2;
    wake();
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  }).observe(canvas);
  new MutationObserver(wake).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  document.addEventListener("visibilitychange", wake);
  reduced.addEventListener("change", wake);

  // A hovering card lends its colour to the light. Taps launch a travelling wave.
  function point(e) {
    const box = canvas.getBoundingClientRect();
    cursor.tx = e.clientX - box.left;
    cursor.ty = e.clientY - box.top;
    tint =
      accents[e.target.closest("[data-project]")?.dataset.project] || colors[0];
  }
  section.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    point(e);
    cursor.inside = true;
    wake();
  });
  section.addEventListener("pointerleave", () => {
    cursor.inside = false;
    wake();
  });
  section.addEventListener("click", (e) => {
    if (!e.detail) return;
    point(e);
    if (waves.length === 3) waves.shift();
    waves.push({
      x: cursor.tx,
      y: cursor.ty,
      color: tint,
      start: performance.now(),
    });
    wake();
  });

  function pearl(x, y, r, color, night) {
    ctx.save();
    ctx.translate(x, y);
    const glass = ctx.createRadialGradient(0, 0, r * 0.16, 0, 0, r);
    glass.addColorStop(0, "#ffffff02");
    glass.addColorStop(0.7, color + "18");
    glass.addColorStop(0.93, color + "42");
    glass.addColorStop(1, "#ffffff77");
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, tau);
    ctx.fillStyle = glass;
    ctx.fill();
    ctx.strokeStyle = night ? "#ffffff88" : color + "aa";
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.87, 3.66, 4.36);
    ctx.strokeStyle = "#ffffffd4";
    ctx.lineWidth = Math.max(1.2, r * 0.044);
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();
  }

  function draw(now) {
    frame = 0;
    if (!visible || !width || !height || document.hidden) return;
    const still = reduced.matches,
      night = dark();
    const dt = Math.min(50, now - previous);
    previous = now;
    if (!still) phase += dt * 0.00043;
    const follow = still ? 1 : 1 - Math.exp(-dt / 95);
    cursor.x += (cursor.tx - cursor.x) * follow;
    cursor.y += (cursor.ty - cursor.y) * follow;
    cursor.strength += (Number(cursor.inside) - cursor.strength) * follow;
    const t = still ? 0 : phase;
    const box = canvas.getBoundingClientRect();
    const drift = still
      ? 0
      : (box.top - section.getBoundingClientRect().top) * 0.00088;
    const unit = Math.min(width, height);
    const radius = Math.max(145, unit * 0.4);
    const reach = Math.max(width, height) * 0.86;
    ctx.clearRect(0, 0, width, height);
    if (cursor.strength > 0.01) {
      const glow = ctx.createRadialGradient(
        cursor.x,
        cursor.y,
        0,
        cursor.x,
        cursor.y,
        radius,
      );
      glow.addColorStop(0, tint + "88");
      glow.addColorStop(1, tint + "00");
      ctx.globalAlpha = cursor.strength;
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.globalAlpha = 1;
    for (let i = waves.length - 1; i >= 0; i--) {
      const wave = waves[i];
      wave.age = Math.max(0, (now - wave.start) / 1250);
      if (wave.age >= 1) {
        waves.splice(i, 1);
        continue;
      }
      wave.radius = still ? 80 : reach * (1 - (1 - wave.age) ** 2);
      ctx.globalAlpha = (1 - wave.age) ** 2;
      ctx.strokeStyle = wave.color;
      ctx.beginPath();
      ctx.arc(wave.x, wave.y, wave.radius, 0, tau);
      ctx.lineWidth = 2;
      ctx.stroke();
      if (!still)
        for (let j = 0; j < 16; j++) {
          const angle = (j * tau) / 16;
          const d = wave.radius * (0.33 + 0.2 * Math.sin(j * 37));
          pearl(
            wave.x + Math.cos(angle) * d,
            wave.y + Math.sin(angle) * d,
            3 + (j % 5),
            wave.color,
            night,
          );
        }
    }

    // Two bundles twist through one another. Adjacent strands share the same
    // force field, so they bend around a pointer without stretching the cards.
    const steps = Math.max(56, Math.min(132, Math.ceil(width / 12)));
    const strands = width < 650 ? 24 : 38;
    const palette = night
      ? ["#ff863b", "#ff4988", "#996aff", "#45dffc"]
      : ["#fb5308", "#fa2880", "#7042f5", "#305bd8"];
    ctx.globalCompositeOperation = night ? "lighter" : "source-over";
    for (let band = 0; band < 2; band++) {
      const ink = ctx.createLinearGradient(0, 0, width, height * 0.3);
      palette.forEach((color, i) =>
        ink.addColorStop(i / 3, band ? palette[3 - i] : color),
      );
      ctx.strokeStyle = ink;
      ctx.fillStyle = ink;
      for (let row = 0; row < strands; row++) {
        const f = row / (strands - 1);
        const seed = band * 3.1 + drift * 0.65 + t * 0.53;
        const bead = Math.floor(
          steps * (0.5 + 0.48 * Math.sin(seed + row * 22 + t * 0.22)),
        );
        let bx, by;
        ctx.beginPath();
        for (let j = 0; j <= steps; j++) {
          const u = j / steps;
          const x = width * u;
          const sweep = Math.sin(u * 5.6 + seed + f * 1.75);
          let y =
            height *
            (0.38 +
              band * 0.26 +
              sweep * 0.215 +
              0.085 * Math.cos(u * 9.4 - seed * 1.3 + f * 2.4) +
              0.155 * (f - 0.5));
          if (cursor.strength > 0.005 && !still) {
            const dx = (x - cursor.x) / radius,
              dy = (y - cursor.y) / radius;
            const push = Math.max(0, 1 - dx * dx - dy * dy);
            y += cursor.strength * push * push * (dy * radius * 0.95 - 30);
          }
          if (!still)
            for (const wave of waves) {
              const d = (Math.hypot(x - wave.x, y - wave.y) - wave.radius) / 75;
              if (Math.abs(d) < 1)
                y += Math.cos((d * Math.PI) / 2) * 56 * (1 - wave.age);
            }
          ctx.lineTo(x, y);
          if (j === bead) {
            bx = x;
            by = y;
          }
        }
        ctx.lineWidth = row % 9 === 0 ? 1.6 : 0.85;
        ctx.globalAlpha =
          (night ? 0.48 : 0.54) * (0.46 + 0.54 * Math.cos(f * Math.PI) ** 2);
        ctx.stroke();
        if (row % 3 === 0) {
          ctx.globalAlpha = 0.9;
          ctx.beginPath();
          ctx.arc(bx, by, row % 9 === 0 ? 3 : 1.6, 0, tau);
          ctx.fill();
        }
      }
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    for (let i = 0; i < 12; i++) {
      const angle = i * 2.41 + t * 0.32;
      let x =
        width * (0.05 + ((i * 0.381966) % 0.9)) +
        Math.cos(angle) * unit * 0.065;
      let y = height * (0.5 + 0.44 * Math.sin(angle + drift));
      if (!still) {
        const dx = x - cursor.x,
          dy = y - cursor.y;
        const force =
          cursor.strength * Math.max(0, 1 - Math.hypot(dx, dy) / radius);
        x += dx * force * 0.6;
        y += dy * force * 0.6;
      }
      const size = unit * (0.009 + 0.05 * (((i * 7) % 11) / 10) ** 2);
      pearl(x, y, size, palette[i % 4], night);
    }
    if (!still || waves.length) wake();
  }
}
