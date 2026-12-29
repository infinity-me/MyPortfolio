// This renderer runs in a dedicated worker where supported. Keep it independent
// of the DOM so the same effects work on browsers with only a 2D canvas.
const light = ["#fb5308", "#fa2880", "#7042f5", "#305bd8"];
const dark = ["#ff863b", "#ff4988", "#996aff", "#45dffc"];
const tau = 2 * Math.PI;
export function createSky(canvas, inWorker = false) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const cursor = { x: 0, y: 0, tx: 0, ty: 0, strength: 0, inside: false };
  const waves = [];
  let width = 0,
    height = 0,
    frame = 0,
    previous = 0,
    phase = 0;
  let active = false,
    still = false,
    night = false,
    tint = "#ff5b18",
    inks;

  function wake() {
    if (active && width && height && !frame)
      frame = requestAnimationFrame(draw);
  }

  function resize(size) {
    width = size.width;
    height = size.height;
    // Limit the size of each transparent frame, especially on high-DPI screens.
    const pixels = inWorker ? 1250000 : 820000;
    const scale = Math.min(
      size.ratio,
      1.5,
      Math.sqrt(pixels / (width * height)),
    );
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    inks = null;
    cursor.x = cursor.tx = width / 2;
    cursor.y = cursor.ty = height / 2;
  }

  function update(data) {
    if (data.size) resize(data.size);
    if (data.state) {
      if (night !== data.state.night) inks = null;
      ({ active, night, still } = data.state);
      if (!active) {
        cancelAnimationFrame(frame);
        frame = 0;
        waves.length = 0;
        cursor.inside = false;
        cursor.strength = 0;
        return;
      }
    }
    if (data.point) {
      const { x, y, color } = data.point;
      cursor.tx = x;
      cursor.ty = y;
      tint = color;
      if (data.tap) {
        if (waves.length === 3) waves.shift();
        waves.push({ x, y, color, start: performance.now() });
      } else cursor.inside = true;
    }
    if (data.leave) cursor.inside = false;
    wake();
  }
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
    if (!active) return;
    // Slow ambient drift needs fewer frames than a pointer or a ripple.
    const moving =
      waves.length ||
      Math.abs(cursor.x - cursor.tx) + Math.abs(cursor.y - cursor.ty) > 0.5 ||
      Math.abs(cursor.strength - Number(cursor.inside)) > 0.01;
    const interval = moving ? (inWorker ? 16 : 32) : inWorker ? 32 : 48;
    if (!still && now - previous < interval) return wake();
    const dt = Math.min(80, now - previous);
    previous = now;
    if (!still) phase += dt * 0.00043;
    const follow = still ? 1 : 1 - Math.exp(-dt / 95);
    cursor.x += (cursor.tx - cursor.x) * follow;
    cursor.y += (cursor.ty - cursor.y) * follow;
    cursor.strength += (Number(cursor.inside) - cursor.strength) * follow;
    const t = still ? 0 : phase;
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
      ctx.fillRect(
        cursor.x - radius,
        cursor.y - radius,
        radius * 2,
        radius * 2,
      );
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
    const steps = Math.min(76, Math.max(32, Math.ceil(width / 22)));
    const strands = width < 650 ? 20 : 30;
    const palette = night ? dark : light;
    inks ??= [palette, [...palette].reverse()].map((colors) => {
      const ink = ctx.createLinearGradient(0, 0, width, height * 0.3);
      colors.forEach((color, i) => ink.addColorStop(i / 3, color));
      return ink;
    });
    ctx.globalCompositeOperation = night ? "lighter" : "source-over";
    for (let band = 0; band < 2; band++) {
      const ink = inks[band];
      const seed = band * 3.1 + t * 0.53;
      ctx.strokeStyle = ink;
      ctx.fillStyle = ink;
      for (let row = 0; row < strands; row++) {
        const f = row / (strands - 1);
        const bead = Math.floor(
          steps * (0.5 + 0.48 * Math.sin(seed + row * 22 + t * 0.22)),
        );
        let bx, by, prevX, prevY;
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
              const d =
                (Math.sqrt((x - wave.x) ** 2 + (y - wave.y) ** 2) -
                  wave.radius) /
                75;
              if (Math.abs(d) < 1)
                y += Math.cos((d * Math.PI) / 2) * 56 * (1 - wave.age);
            }
          // Midpoint splines keep the strands continuous with fewer samples.
          if (j === 0) ctx.moveTo(x, y);
          else
            ctx.quadraticCurveTo(
              prevX,
              prevY,
              (prevX + x) / 2,
              (prevY + y) / 2,
            );
          prevX = x;
          prevY = y;
          if (j === bead) {
            bx = x;
            by = y;
          }
        }
        ctx.lineTo(prevX, prevY);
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
      let y = height * (0.5 + 0.44 * Math.sin(angle));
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

  return update;
}
