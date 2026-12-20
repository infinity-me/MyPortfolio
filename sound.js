// An original slow electric-piano loop, soft bass and filtered noise Foley.
let ctx,
  out,
  noise,
  timer,
  step = 0,
  next = 0,
  score = -1;
let enabled = false,
  chosen = false;
let height = 0;
export function atmosphere(value) {
  if (enabled && height < 0.45 && value >= 0.45) wind(4, 0.075, 1140, 0.48);
  height = value;
}
function tone(
  hz,
  length,
  level,
  type = "sine",
  at = ctx.currentTime,
  bend = 1,
) {
  const o = ctx.createOscillator(),
    amp = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(hz, at);
  o.frequency.exponentialRampToValueAtTime(hz * bend, at + length);
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.exponentialRampToValueAtTime(
    level,
    at + Math.min(0.03, length * 0.24),
  );
  amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
  o.connect(amp).connect(out);
  o.start(at);
  o.stop(at + length + 0.02);
}
function wind(length, v, f, peak = 0.1) {
  const o = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    amp = ctx.createGain(),
    now = ctx.currentTime;
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(f, now);
  filter.frequency.exponentialRampToValueAtTime(f * 0.23, now + length);
  o.buffer = noise;
  o.loop = true;
  amp.gain.setValueAtTime(0, now);
  amp.gain.linearRampToValueAtTime(v, now + peak * length);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + length);
  o.connect(filter).connect(amp).connect(out);
  o.start();
  o.stop(now + length);
}
function compose() {
  while (next < ctx.currentTime + 0.28) {
    if (next < ctx.currentTime - 0.3) next = ctx.currentTime;
    const chord = [
      [0, 4, 7, 11],
      [-3, 0, 4, 7],
      [-7, -3, 0, 4],
      [-5, -1, 2, 7],
    ][Math.floor(step / 8) % 4];
    const freq = (n) =>
      220 * 2 ** ((n + ([0, 3, 5, 2, -2, 7, 4, -3][score] ?? 0)) / 12);
    const atten = Math.max(0.001, 1 - height * 0.43);
    if (height > 0.55 || score === 7) {
      const intensity = height > 0.55 ? Math.min(1, height / 2.6) : 0.39;
      if (step % 4 === 0)
        tone(
          freq(chord[(step / 4) % 4]) / 2,
          5,
          0.097 * intensity,
          "sine",
          next,
        );
      if (step % 8 === 0)
        tone(freq(chord[0]) / 4, 7, 0.138 * intensity, "sine", next);
      if (step % 8 === 6)
        tone(freq(chord[3]) * 2, 3, 0.035 * intensity, "sine", next);
    }
    if (step % 8 === 0) {
      tone(freq(chord[0]) / 2, 3.6, 0.115 * atten, "sine", next);
      chord.forEach((n, i) =>
        tone(freq(n), 4, 0.035 * atten, "triangle", next + i * 0.054),
      );
    }
    let pattern =
      score === 5
        ? [0, 1, 3, 2, 1, 2, 0, 1]
        : [2, -1, 3, 2, -1, 0, 1, -1, 2, 3, -1, 2, 0, -1, 1, 0];
    let p = pattern[step % pattern.length];
    if (p !== -1) {
      tone(freq(chord[p]) * 2, 1.94, 0.056 * atten, "sine", next);
      tone(freq(chord[p]) * 4, 0.72, 0.008 * atten, "sine", next + 0.025);
    }
    if (step % 4 === 0) tone(98, 0.26, 0.07 * atten, "sine", next, 0.4);
    step++;
    next += score === 5 ? 0.29 : 0.392;
  }
}
export function music(i) {
  score = i;
}
export function audio(auto = false) {
  if (auto && chosen) return;
  chosen = true;
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0.55;
    out.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const buf = noise.getChannelData(0);
    for (let j = 0; j < buf.length; j++) buf[j] = Math.random() * 2 - 1;
    next = ctx.currentTime;
    timer = setInterval(compose, 110);
  }
  enabled = !enabled;
  if (enabled) ctx.resume();
  else ctx.suspend();
  document.getElementById("sound").setAttribute("aria-pressed", enabled);
  document.getElementById("soundLabel").textContent = enabled
    ? "Sound on"
    : "Sound off";
  const orbitSound = document.getElementById("orbitSound");
  orbitSound.setAttribute("aria-pressed", enabled);
  orbitSound.textContent = enabled ? "Sound on" : "Sound off";
}
export function cosmicChord(i) {
  if (!enabled) return;
  const notes = [
    [220, 330, 493.88],
    [146.83, 220, 369.99, 554],
    [130.81, 329.63, 392],
    [164.81, 246.94, 392, 493.88],
    [110, 277.18, 329.63, 440, 659.25],
    [110, 220, 329.63],
  ][i];
  notes.forEach((n, j) => {
    const t = ctx.currentTime + j * 0.129;
    tone(n, 3.9, 0.066, "sine", t);
    if (i > 0) tone(n * 1.002, 5.4, 0.019, "triangle", t + 0.13);
    tone(n * 2, 1.72, 0.019, "sine", t);
  });
}
export function fx(name) {
  if (!enabled) return;
  switch (name) {
    case "chair":
      wind(0.58, 0.12, 810);
      tone(132, 0.46, 0.039, "triangle", ctx.currentTime, 0.68);
      break;
    case "cloth":
      wind(0.38, 0.038, 1730, 0.35);
      break;
    case "tap":
      wind(0.061, 0.14, 1520);
      tone(341, 0.139, 0.127, "sine", ctx.currentTime, 0.432);
      tone(639, 0.18, 0.034, "sine", ctx.currentTime + 0.065, 1.23);
      break;
    case "flick":
      wind(0.113, 0.14, 5890);
      tone(674, 0.39, 0.086, "sine", ctx.currentTime, 1.88);
      break;
    case "energy":
      wind(2.41, 0.122, 3800, 0.47);
      tone(129, 2.98, 0.093, "triangle", ctx.currentTime, 6.6);
      break;
    case "pluck":
      wind(0.59, 0.124, 3500);
      tone(556, 0.16, 0.096, "sine", ctx.currentTime, 1.39);
      break;
    case "rail":
      tone(188, 1.42, 0.062, "triangle");
      tone(282, 1.37, 0.05, "sine");
      wind(1.26, 0.12, 1090);
      break;
    case "dog":
      tone(211, 0.361, 0.049, "triangle", ctx.currentTime, 0.43);
      wind(0.36, 0.11, 780);
      break;
    case "chirp":
      tone(1093, 0.34, 0.047, "sine", ctx.currentTime, 1.43);
      tone(1508, 0.278, 0.03, "sine", ctx.currentTime + 0.22, 0.75);
      break;
    case "servo":
      wind(0.28, 0.058, 1700);
      tone(356, 0.25, 0.056, "sine", ctx.currentTime, 1.59);
      break;
    case "star":
    case "award":
      [523, 659, 784, 1046].forEach((f, i) =>
        tone(f, 1.5, 0.05, "sine", ctx.currentTime + i * 0.096),
      );
      break;
    case "key":
      wind(0.044, 0.155, 4300);
      tone(
        320 + Math.random() * 160,
        0.066,
        0.09,
        "triangle",
        ctx.currentTime,
        0.49,
      );
      break;
    case "grass":
      wind(0.185, 0.092, 3900);
      wind(0.18, 0.073, 764);
      break;
    case "boards":
      tone(154, 0.134, 0.088, "triangle", ctx.currentTime, 0.61);
      wind(0.087, 0.177, 2096);
      break;
    case "purr":
      for (let i = 0; i < 22; i++)
        tone(
          67 + (i % 3),
          0.093,
          0.024,
          "sine",
          ctx.currentTime + 0.051 * i,
          0.9,
        );
      break;
    case "step":
      wind(0.16, score === 7 ? 0.095 : 0.26, score === 7 ? 580 : 970);
      tone(
        108,
        0.12,
        score === 7 ? 0.048 : 0.105,
        "sine",
        ctx.currentTime,
        0.42,
      );
      break;
    case "enter":
      wind(0.106, 0.29, 3400);
      tone(177, 0.23, 0.16, "triangle", ctx.currentTime, 0.45);
      break;
    case "portal":
      wind(3.15, 0.32, 2400, 0.67);
      for (let j = 0; j < 19; j++)
        tone(
          220 * 2 ** ([0, 4, 7, 11, 12][j % 5] / 12 + Math.floor(j / 5)),
          1.4,
          0.042,
          "sine",
          ctx.currentTime + j * 0.133,
        );
      break;
    case "open":
      tone(149, 0.86, 0.12, "triangle", ctx.currentTime, 0.29);
      wind(0.6, 0.28, 1020);
      break;
    default:
      tone(554, 0.52, 0.075);
      tone(830, 0.7, 0.054, "sine", ctx.currentTime + 0.09);
  }
}
document.addEventListener("visibilitychange", () => {
  if (ctx && enabled) {
    if (document.hidden) ctx.suspend();
    else ctx.resume();
  }
});
