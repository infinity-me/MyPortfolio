import * as T from "three";
import {
  V,
  pi,
  group,
  box,
  ell,
  cyl,
  curve,
  ring,
  lit,
  sign,
  mat,
  contactShadow,
} from "./shapes";
import clips from "./motion.json";
import { sculpt } from "./sculpt";
const up = V(0, 1, 0);
function segment(o, a, b) {
  const dir = b.clone().sub(a);
  o.position.copy(a).lerp(b, 0.5);
  o.scale.y = dir.length();
  o.quaternion.setFromUnitVectors(up, dir.normalize());
}
function pose(clip, frame) {
  const f = frame % clip.length,
    a = clip[Math.floor(f)],
    b = clip[(Math.floor(f) + 1) % clip.length];
  const pts = [];
  for (let j = 0; j < a.length; j += 3)
    pts.push(
      V(a[j], a[j + 1], a[j + 2] - a[2])
        .lerp(V(b[j], b[j + 1], b[j + 2] - b[2]), f % 1)
        .multiplyScalar(0.001),
    );
  return pts;
}
export function actor(parent, statue = false) {
  const root = group(parent),
    head = group(root),
    torso = group(root),
    hips = group(root);
  const bronze = new T.MeshStandardMaterial({
    color: 0xcc8954,
    metalness: 0.46,
    roughness: 0.42,
  });
  const coat = statue ? bronze : 0x335065,
    trim = statue ? 0xfac475 : 0xff9157,
    pants = statue ? 0x957051 : 0x182335,
    skin = statue ? bronze : 0xb96946,
    sole = statue ? bronze : 0xddd4b9;
  const expression = sculpt(head, skin, statue);
  const headset = group(head);
  if (!statue) {
    curve(
      headset,
      0x192333,
      Array.from({ length: 17 }, (_, i) =>
        V(
          Math.cos((pi * i) / 16) * 0.132,
          Math.sin((pi * i) / 16) * 0.17 + 0.005,
          -0.012,
        ),
      ),
      0.016,
    );
    for (const s of [-1, 1]) {
      ell(headset, 0x101928, s * 0.12, -0.002, -0.005, 0.033, 0.068, 0.055);
      cyl(
        headset,
        0x38475d,
        s * 0.143,
        -0.002,
        -0.005,
        0.05,
        0.021,
      ).rotation.z = pi / 2;
      ring(
        headset,
        lit(0xff9052),
        s * 0.155,
        -0.002,
        -0.005,
        0.036,
        0.003,
      ).rotation.y = pi / 2;
    }
  }
  ell(hips, pants, 0, 0, 0, 0.193, 0.122, 0.14);
  // The jacket is built around the spine, with a separate ribbed waistband, collar and shoulder yoke.
  cyl(torso, coat, 0, -0.048, 0, 0.172, 0.826, 0.206).scale.z = 0.72;
  ell(torso, coat, 0, 0.316, 0, 0.247, 0.205, 0.153);
  cyl(torso, pants, 0, -0.437, 0, 0.176, 0.1, 0.179).scale.z = 0.74;
  cyl(torso, coat, 0, 0.485, 0.016, 0.114, 0.13, 0.104).scale.z = 0.94;
  for (const s of [-1, 1]) {
    const collar = box(
      torso,
      coat,
      s * 0.065,
      0.43,
      0.098,
      0.09,
      0.18,
      0.053,
      0.015,
    );
    collar.rotation.z = s * -0.49;
  }
  box(torso, trim, 0, -0.012, 0.143, 0.009, 0.86, 0.009);
  for (const s of [-1, 1]) {
    box(torso, coat, s * 0.1, 0.18, 0.129, 0.1, 0.124, 0.018, 0.008);
    box(torso, trim, s * 0.1, 0.22, 0.141, 0.078, 0.009, 0.004);
  }
  if (!statue) {
    const patch = group(torso, 0, 0.23, -0.145);
    patch.rotation.y = pi;
    sign(patch, "Λ M", 0, 0, 0, 0.153, 0.115, "#ffac75");
    sign(patch, "AMANVERSE", 0, -0.092, 0, 0.166, 0.041);
  }
  const neck = cyl(root, skin, 0, 0, 0, 0.079, 1, 0.073);
  const limbs = [1, -1].map((s) => {
    const thigh = cyl(root, pants, 0, 0, 0, 0.083, 1, 0.103);
    const knee = ell(root, pants, 0, 0, 0, 0.083, 0.083, 0.085);
    const leg = cyl(root, pants, 0, 0, 0, 0.057, 1, 0.083);
    const shoe = group(root);
    const shade = statue ? null : contactShadow(root, 0.394, 0.57, 0.91);
    box(shoe, sole, 0, -0.077, 0.05, 0.129, 0.044, 0.277, 0.021);
    box(shoe, pants, 0, -0.039, 0.05, 0.123, 0.072, 0.265, 0.032);
    box(shoe, trim, 0, -0.025, 0.025, 0.127, 0.024, 0.042, 0.005);
    const shoulder = ell(root, coat, 0, 0, 0, 0.093, 0.101, 0.101);
    const upper = cyl(root, coat, 0, 0, 0, 0.074, 1, 0.094);
    for (const [y, rad] of [
      [-0.37, 0.079],
      [-0.32, 0.08],
      [-0.19, 0.082],
    ])
      ell(upper, coat, 0, y, 0, rad, 0.049, rad).rotation.z = 0.085 * s;
    const elbow = ell(root, coat, 0, 0, 0, 0.074, 0.075, 0.076);
    const sleeve = group(root);
    cyl(sleeve, coat, 0, 0.04, 0, 0.056, 0.92, 0.075);
    cyl(sleeve, pants, 0, -0.43, 0, 0.05, 0.14, 0.055);
    cyl(sleeve, trim, 0, -0.365, 0, 0.056, 0.025);
    const hand = group(root);
    ell(hand, skin, 0, 0.006, 0.04, 0.044, 0.023, 0.062);
    ell(hand, skin, -s * 0.041, 0.002, 0.048, 0.014, 0.015, 0.036).rotation.y =
      -s * 0.48;
    const fingers = [];
    for (let i = 0; i < 4; i++) {
      const finger = group(hand, s * (i - 1.5) * 0.02, 0.004, 0.077);
      const l = [0.069, 0.076, 0.067, 0.054][i];
      ell(finger, skin, 0, 0, l * 0.24, 0.0105, 0.012, l * 0.34);
      ell(
        finger,
        skin,
        0,
        -0.011,
        l * 0.71,
        0.0095,
        0.011,
        l * 0.336,
      ).rotation.x = 0.54;
      fingers.push(finger);
    }
    return {
      thigh,
      knee,
      leg,
      shoe,
      shade,
      shoulder,
      upper,
      elbow,
      sleeve,
      hand,
      fingers,
      s,
    };
  });
  let points,
    phase = 0;
  function render(p, sit, time, press = 0, typing = false) {
    hips.position.copy(p[0]);
    segment(torso, p[0], p[2]);
    torso.rotateY(-Math.atan2(p[9].z - p[17].z, p[9].x - p[17].x));
    segment(neck, p[2], p[3].clone().add(V(0, 0.05, 0)));
    head.position.copy(p[3]).lerp(p[4], 0.39);
    head.rotation.set(
      sit ? 0.085 + press * 0.18 : 0.03,
      statue ? -0.15 : Math.sin(time * 1.33) * 0.053,
      statue ? 0.04 : Math.sin(time * 1.6) * 0.014,
    );
    limbs.forEach(
      (
        {
          thigh,
          knee,
          leg,
          shoe,
          shade,
          shoulder,
          upper,
          elbow,
          sleeve,
          hand,
          fingers,
          s,
        },
        i,
      ) => {
        const [a, b, c, d, e, f, g, h] = p.slice(5 + i * 8);
        segment(thigh, b, a);
        knee.position.copy(b);
        segment(leg, c, b);
        shoe.position.copy(c);
        if (shade) {
          shade.position.set(c.x, 0.037, c.z + 0.045);
          shade.material.opacity = 0.85 * Math.max(0.12, 1 - (c.y - 0.095) * 3);
        }
        shoe.rotation.set(
          -Math.atan2(d.y - c.y, 0.14) - 0.49,
          Math.atan2(d.x - c.x, d.z - c.z),
          0,
          "YXZ",
        );
        shoulder.position.copy(e);
        segment(upper, f, e);
        elbow.position.copy(f);
        segment(sleeve, g, f);
        hand.position.copy(g);
        hand.lookAt(root.localToWorld(h.clone()));
        if (sit) hand.rotation.set(0.09, 0, 0);
        else hand.rotateZ((s * pi) / 2);
        fingers.forEach(
          (o, k) =>
            (o.rotation.x = sit
              ? (i === 1 && k === 3 ? press * 0.69 : 0.24) +
                (typing ? 0.16 * Math.sin(time * 19 + k * 2 + i) : 0)
              : 0.48),
        );
      },
    );
  }
  function seated(t, reach = 0, press = 0, typing = false, draw = true) {
    const breath = Math.sin(t * 1.8) * 0.007;
    const p = [
      V(0, 0.56, 0),
      V(0, 0.92, 0.044),
      V(0, 1.11 + breath, 0.093),
      V(0, 1.195 + breath, 0.119),
      V(0, 1.405 + breath, 0.159),
    ];
    for (let s of [1, -1]) {
      const r = s < 0 ? reach : 0;
      p.push(
        V(s * 0.105, 0.56, 0),
        V(s * 0.16, 0.51, 0.421),
        V(s * 0.16, 0.1, 0.36),
        V(s * 0.16, 0.02, 0.501),
        V(s * 0.207, 1.043 + breath, 0.061),
        V(s * 0.247, 0.825, 0.188),
        V(
          s * (0.123 + 0.051 * r),
          0.826 +
            0.038 * r -
            0.023 * press * r +
            (typing ? 0.006 * Math.sin(18 * t + s) : 0),
          0.413 + 0.026 * r,
        ),
        V(s * 0.13, 0.81, 0.54),
      );
    }
    points = p;
    if (draw) render(p, true, t, press, typing);
    return p;
  }
  let airtime = 0,
    landing = 0;
  function update(dt, t, speed = 0, jump = false, opening = 0) {
    const running = speed > 3.5;
    if (!jump && airtime > 0.1) landing = 0.22;
    airtime = jump ? airtime + dt : 0;
    landing = Math.max(0, landing - dt);
    const clip = statue
      ? clips.Idle_arms
      : opening
        ? clips["Action_interact.glb"]
        : jump
          ? clips.Jump_in
          : speed > 0.05
            ? running
              ? clips.Run_jog
              : clips["Walk_forwards.glb"]
            : clips["Idle_relaxed.glb"];
    phase += (dt * speed) / (running ? 5.25 : 1.38);
    const next = pose(
      clip,
      statue
        ? 30
        : opening
          ? opening * 58
          : jump
            ? Math.min(clip.length - 1, airtime * 36)
            : speed < 0.05
              ? t * 30
              : phase * clip.length,
    );
    if (statue || opening || (!jump && speed <= 0.05)) {
      // Relax the source rig's broad ready stance into a neutral, asymmetric pose.
      for (const j of [6, 7, 8, 14, 15, 16]) next[j].x *= j < 9 ? 0.73 : 0.64;
      for (const j of [7, 8, 15, 16]) next[j].z *= 0.56;
      for (const j of [1, 2, 3, 4, 9, 10, 11, 12, 17, 18, 19, 20]) {
        next[j].y += 0.005 * Math.sin(t * 1.8);
        next[j].x += 0.009 * Math.sin(t * 0.85);
      }
    }
    if (landing > 0) {
      const squash = 0.095 * Math.sin((landing / 0.22) * pi);
      for (const i of [0, 1, 2, 3, 4, 5, 9, 10, 11, 12, 13, 17, 18, 19, 20])
        next[i].y -= squash;
      for (const i of [6, 14]) next[i].z += squash;
    }
    if (!points) points = next;
    else points.forEach((v, i) => v.lerp(next[i], 1 - Math.exp(-dt * 19)));
    render(points, false, t);
  }
  update(0, 0);
  return {
    root,
    seated,
    update,
    head,
    headset,
    expression,
    limbs,
    render,
    pose: () => points.map((p) => p.clone()),
    stride: (cycles) =>
      pose(
        clips["Walk_forwards.glb"],
        cycles * clips["Walk_forwards.glb"].length,
      ),
    idle: (t) => pose(clips["Idle_relaxed.glb"], t * 30),
  };
}
