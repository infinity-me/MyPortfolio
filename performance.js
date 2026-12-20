import { V, ease, pi, clamp } from "./shapes";
const mix = (a, b, s) => a.map((p, i) => p.lerp(b[i], s));
const ramp = (p, a, b) => ease((p - a) / (b - a));
// Two-link inverse kinematics. Keep the elbow on the outward side of the reach plane.
export function joint(a, b, pole, l = 0.268, m = 0.246) {
  const axis = b.clone().sub(a),
    d = Math.max(0.001, axis.length());
  axis.normalize();
  const x = (l * l - m * m + d * d) / (2 * d);
  pole.addScaledVector(axis, -axis.dot(pole)).normalize();
  return a
    .clone()
    .addScaledVector(axis, x)
    .addScaledVector(pole, Math.sqrt(Math.max(0, l * l - x * x)));
}
export function perform(office, t, p, returning, tap, look, sip, shake, angle) {
  const { visitor: v, seat, mug } = office;
  const root = v.root;
  const rise = returning ? 1 - ramp(p, 0.962, 0.988) : ramp(p, 0.35, 0.55);
  const push = returning ? 1 - ramp(p, 0.981, 1) : ramp(p, 0.19, 0.342);
  const move = returning ? 1 - ramp(p, 0.909, 0.959) : ramp(p, 0.55, 0.754);
  const turn = returning
    ? pi + pi * 0.5 * (ramp(p, 0.9, 0.916) + ramp(p, 0.953, 0.965))
    : pi * 0.5 * (ramp(p, 0.51, 0.573) + ramp(p, 0.725, 0.76));
  const lift = ramp(p, 0.75, 0.822) * (1 - ramp(p, 0.864, 0.907));
  const flick = ramp(p, 0.815, 0.847),
    swipe = ramp(p, 0.839, 0.867);
  const notice = ramp(p, 0.158, 0.31) * (1 - ramp(p, 0.46, 0.57));
  const rub = ramp(tap, 0.68, 1.28) * (1 - ramp(tap, 2.36, 3.21));
  const hit = ramp(tap, 0, 0.091) * (1 - ramp(tap, 0.094, 0.353));
  const surprise = ramp(tap, 0.16, 0.48) * (1 - ramp(tap, 2.69, 3.48));
  const drink = ramp(sip, 0.38, 1.26) * (1 - ramp(sip, 1.87, 2.68)),
    grab = ramp(sip, 0, 0.432) * (1 - ramp(sip, 2.63, 3.08));
  const bend = Math.sin(pi * rise),
    focus = notice + surprise + look * 0.48;
  const glance = Math.max(-1.195, Math.min(1.195, angle)) * Math.min(1, focus);
  seat.position.z = -0.476 * push - 0.49 * ramp(rise, 0.23, 0.96);
  root.rotation.y = turn;
  root.position.set(
    move * 1.45,
    0,
    -0.476 * push + 0.247 * rise - 0.123 * move,
  );
  const seated = v.seated(
    t,
    0,
    0,
    p < 0.15 && tap < 0 && sip < 0 && Math.sin(t * 2.18) > 0.11,
    false,
  );
  let idle = v.idle(t);
  for (let j of [6, 7, 8, 14, 15, 16]) idle[j].x *= 0.68;
  for (let j of [7, 8, 15, 16]) idle[j].z *= 0.4;
  let q = mix(seated, idle, rise);
  if (push > 0 && rise < 1) {
    for (const j of [1, 2, 3, 4, 9, 17])
      q[j].z += 0.157 * bend + 0.068 * notice;
    for (let j of [2, 3, 4, 9, 17]) q[j].y -= 0.061 * bend;
    for (let i = 0; i < 2; i++) {
      const k = 5 + i * 8,
        s = i === 0 ? 1 : -1,
        arm = k + 4;
      const plant = V(s * 0.16, 0.1, 0.247 * (1 - rise) + s * 0.035);
      const support = push * (1 - ramp(rise, 0.8, 1));
      q[k + 2].lerp(plant, support);
      q[k + 3].lerp(q[k + 2].clone().add(V(s * 0.026, -0.079, 0.14)), support);
      q[k + 1].lerp(
        joint(q[k], q[k + 2], V(s * 0.09, 0, 1), 0.429, 0.452),
        support,
      );
      const rest = ramp(push, 0, 0.72) * (1 - ramp(rise, 0.24, 0.81));
      q[arm + 2].lerp(V(0.285 * s, 0.732, 0.054 - 0.233 * rise), rest);
      q[arm + 3].lerp(q[arm + 2].clone().add(V(0, -0.032, 0.118)), rest);
      q[arm + 1].lerp(
        joint(q[arm], q[arm + 2], V(s * 0.38, -0.26, -1)),
        Math.sqrt(rest),
      );
    }
  }
  if (move > 0.001 && move < 0.999) {
    const stride = v.stride((returning ? 1 - move : move) * 1.09);
    q = mix(q, stride, ramp(move, 0, 0.101) * (1 - ramp(move, 0.885, 1)));
  }
  if (tap >= 0) {
    for (let j of [1, 2, 3, 4, 9, 17]) q[j].x -= hit * 0.042;
    q[9].y += hit * 0.031;
    q[17].y += hit * 0.04;
  }
  if (rub > 0 || grab > 0) {
    const hand = q[11];
    const temple = q[3]
      .clone()
      .add(
        V(
          0.167 + 0.01 * Math.cos(t * 8),
          0.105 + 0.024 * Math.sin(t * 9),
          0.057,
        ),
      );
    hand.lerp(temple, rub);
    q[12].lerp(temple.clone().add(V(-0.043, 0.108, -0.038)), rub);
    hand.lerp(V(0.492, 0.835, 0.442).lerp(V(0.156, 1.145, 0.294), drink), grab);
    q[12].lerp(hand.clone().add(V(0.048, 0.027, 0.091)), grab);
    q[10] = joint(q[9], hand, V(1, -0.73, 0.7));
  }
  mug.position.copy(V(0.568, 0.83, 0.528)).lerp(V(0.049, 1.139, 0.337), drink);
  mug.rotation.x = -drink * 0.58;
  if (lift) {
    const target = V(
      -0.224 - 0.139 * flick - 0.14 * swipe,
      1.212 + 0.105 * lift + 0.035 * swipe,
      0.372,
    );
    q[19].lerp(target, lift);
    q[20].copy(q[19]).add(V(-0.061, 0.023, 0.133));
    q[18] = joint(q[17], q[19], V(-0.4, -1, -0.4));
  }
  v.render(
    q,
    p < 0.206 && !rub && !grab,
    t,
    0,
    p < 0.15 && tap < 0 && sip < 0 && Math.sin(t * 2.18) > 0.11,
  );
  const head = v.head;
  head.rotation.x +=
    0.29 * hit -
    0.178 * focus +
    0.04 * rub * Math.sin(t * 6) -
    0.095 * drink +
    0.091 * bend;
  head.rotation.y += glance - 0.52 * lift + 0.083 * rub * Math.sin(t * 4);
  if (shake && tap >= 0)
    head.rotation.y +=
      0.267 *
      Math.sin((tap - 2.36) * 14) *
      ramp(tap, 2.3, 2.56) *
      (1 - ramp(tap, 3.06, 3.47));
  head.rotation.z += 0.23 * hit - 0.13 * rub - 0.057 * notice;
  v.expression(
    Math.max(hit, clamp((Math.cos(t * 1.42) - 0.984) * 65), 0.44 * rub),
    surprise + 0.43 * notice,
    0.86 * notice + 0.54 * ramp(tap, 2.39, 2.85) * (1 - ramp(tap, 2.98, 3.5)),
  );
  if (lift) {
    const { hand, fingers } = v.limbs[1];
    hand.rotation.set(-0.079, -0.58 - 0.52 * swipe, 0.31 - 0.68 * swipe);
    fingers.forEach((o, k) => {
      o.rotation.x = k === 0 ? 0.82 * (1 - flick) - 0.19 * swipe : 0.89;
    });
  }
  return v.limbs[1].fingers[0].localToWorld(V(0, -0.012, 0.066));
}
