import * as T from "three";
import {
  V,
  pi,
  group,
  box,
  ell,
  ring,
  cyl,
  glow,
  sign,
  lit,
  rod,
  clamp,
  ease,
} from "./shapes";
import { profile, earned } from "./records";
export function buildRobot(parent) {
  const root = group(parent),
    body = group(root, 0, 0.121, 0),
    head = group(body, 0, 0.112, 0);
  const white = new T.MeshStandardMaterial({
    color: 0xf2f3ff,
    metalness: 0.29,
    roughness: 0.26,
  });
  const glass = new T.MeshStandardMaterial({
    color: 0x07152a,
    metalness: 0.31,
    roughness: 0.17,
  });
  const led = new T.MeshBasicMaterial({ color: profile.preference.color });
  box(body, white, 0, 0, 0, 0.128, 0.127, 0.12, 0.047);
  box(body, glass, 0, 0.062, 0, 0.089, 0.051, 0.083, 0.017);
  box(head, white, 0, 0, 0, 0.22, 0.141, 0.156, 0.049);
  box(head, glass, 0, -0.002, 0.027, 0.212, 0.129, 0.147, 0.044);
  box(head, 0x293957, 0, 0.044, 0.1004, 0.106, 0.003, 0.002);
  const eyes = [],
    arms = [],
    boots = [];
  for (let s of [-1, 1]) {
    const eye = group(head, s * 0.042, 0.001, 0.102);
    box(eye, led, 0, 0, 0, 0.018, 0.042, 0.006, 0.003);
    glow(eye, 0x88ffff, 0, 0, 0.008, 0.062, 0.086, 0.25);
    const brow = box(eye, led, 0, 0.031, 0, 0.027, 0.003, 0.002);
    eyes.push({ eye, brow, s });
    const ear = group(head, s * 0.109, 0, -0.004);
    ear.rotation.z = pi / 2;
    cyl(ear, glass, 0, 0, 0, 0.039, 0.018);
    cyl(ear, led, 0, -s * 0.01, 0, 0.024, 0.004);
    const arm = group(body, s * 0.08, 0.023, 0);
    ell(arm, glass, 0, 0, 0, 0.024, 0.023, 0.023);
    cyl(arm, white, 0, -0.035, 0, 0.019, 0.052, 0.022);
    const wrist = group(arm, 0, -0.062, 0);
    ell(wrist, led, 0, 0, 0, 0.017, 0.017, 0.017);
    box(wrist, white, 0, -0.023, 0.009, 0.039, 0.039, 0.043, 0.014);
    for (let i = -1; i <= 1; i++)
      box(wrist, glass, i * 0.012, -0.047, 0.018, 0.009, 0.017, 0.011, 0.003);
    arms.push({ arm, wrist, s });
    const leg = group(body, s * 0.033, -0.046, 0);
    cyl(leg, glass, 0, -0.018, 0, 0.014, 0.038);
    box(leg, white, 0, -0.046, 0.012, 0.046, 0.035, 0.072, 0.013);
    boots.push(leg);
  }
  const core = ring(body, led, 0, 0.014, 0.061, 0.023, 0.003);
  for (const s of [-1, 1])
    rod(body, led, V(s * 0.012, 0.002, 0.063), V(0, 0.025, 0.063), 0.002);
  const flame = glow(body, 0x3bf3ff, 0, -0.085, 0, 0.155, 0.15, 0.78);
  sign(body, "A.M.I.", 0, -0.026, 0.062, 0.074, 0.019, "#183247");
  const hearts = sign(body, "♥", 0.124, 0.218, 0.091, 0.068, 0.068, "#ff7c8f");
  const motes = Array.from({ length: 15 }, () =>
    ell(root, led, 0, 0, 0, 0.004, 0.004, 0.004, true),
  );
  function pose(t, mood = "watch", flying = true, wave = 0) {
    const happy = ["joy", "love", "laugh"].includes(mood),
      sleep = mood === "sleep";
    white.color.set(
      earned("master") && profile.preference.gold ? 0xffbf45 : 0xf2f3ff,
    );
    led.color
      .set(mood === "love" ? 0xff6286 : profile.preference.color)
      .multiplyScalar(sleep ? 0.25 : 1);
    flame.visible = flying;
    flame.material.opacity = 0.45 + 0.24 * Math.cos(10 * t);
    body.position.y = 0.115 + Math.sin(t * 3) * (flying ? 0.014 : 0.002);
    body.rotation.x = 0.04 * Math.sin(3 * t);
    core.rotation.z = t * 2;
    head.rotation.z =
      (mood === "curious"
        ? 0.27
        : mood === "sad"
          ? -0.26
          : 0.078 * Math.sin(t * 2)) +
      wave * 0.106;
    head.rotation.x = sleep
      ? 0.34
      : happy
        ? -0.117
        : 0.075 * Math.sin(t * 2.45);
    head.rotation.y = 0.18 * Math.sin(t * 1.51);
    hearts.visible = mood === "love" || (happy && Math.sin(t * 3) > 0.4);
    eyes.forEach(({ eye, brow, s }) => {
      eye.scale.y = sleep
        ? 0.1
        : Math.cos(1.66 * t) > 0.986
          ? 0.08
          : happy
            ? 0.49
            : mood === "wow"
              ? 1.26
              : 1;
      eye.scale.x = happy ? 1.36 : 1;
      eye.rotation.z = s * (happy ? -0.28 : mood === "sad" ? 0.38 : 0);
      brow.rotation.z = s * (mood === "curious" ? 0.47 : 0);
    });
    arms.forEach(({ arm, wrist, s }) => {
      const lift = s === 1 ? wave : 0;
      arm.rotation.z =
        s * (0.27 + 0.123 * Math.sin(t * 3) + lift * 1.91 + (happy ? 0.48 : 0));
      wrist.rotation.z = lift * Math.sin(t * 13) * 0.63;
      wrist.rotation.x = -0.32;
    });
    boots.forEach((leg) => (leg.scale.y = flying ? 0.08 : 1));
    motes.forEach((o, i) => {
      o.visible = happy || mood === "wow";
      const a = t * 3 + i * 2.3;
      o.position.set(
        0.16 * Math.sin(a),
        ((t * 0.5 + i * 0.17) % 1) * 0.36,
        0.16 * Math.cos(a),
      );
    });
  }
  return { root, pose, body, head };
}
