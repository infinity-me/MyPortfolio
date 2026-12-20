import * as T from "three";
import { V, ease, pi, group, box, ell, sign, lit } from "./shapes";
import { joint } from "./performance";
export const ramp = (t, a, b) => ease((t - a) / (b - a));
export const $ = (id) => document.getElementById(id);
export const motion = () =>
  !matchMedia("(prefers-reduced-motion: reduce)").matches;
export function steer(obj, yaw, k) {
  const diff = yaw - obj.rotation.y;
  obj.rotation.y += Math.atan2(Math.sin(diff), Math.cos(diff)) * k;
}
export function reach(q, v, world, amount = 1, side = 0) {
  const n = side ? 17 : 9;
  const dest = v.root.worldToLocal(world.clone());
  const dir = dest.clone().sub(q[n]).normalize();
  const wrist = dest.clone().addScaledVector(dir, -0.081);
  const shoulder = q[n],
    stretch = wrist.distanceTo(shoulder);
  if (stretch > 0.53) wrist.copy(shoulder).addScaledVector(dir, 0.53);
  q[n + 2].lerp(wrist, amount);
  q[n + 3].lerp(dest.clone().addScaledVector(dir, 0.046), amount);
  q[n + 1].lerp(
    joint(shoulder, wrist, V(side ? -0.61 : 0.61, -1, -0.41)),
    amount,
  );
}
export function seatedPose(v, t, s, game = false) {
  const base = v.idle(t),
    pose = v.seated(t, 0, 0, false, false);
  for (let i of [9, 17]) {
    const sign = i === 9 ? 1 : -1;
    const palm = game
      ? V(sign * 0.055, 0.974, 0.347)
      : V(sign * 0.172, 0.678, 0.283);
    pose[i + 2].copy(palm);
    pose[i + 3].copy(palm).add(V(-sign * 0.025, game ? 0.078 : -0.034, 0.102));
    pose[i + 1] = joint(pose[i], palm, V(sign * 0.56, -0.35, -1));
  }
  for (let j of [1, 2, 3, 4, 9, 17])
    pose[j].z += game ? 0.025 : -0.052 + 0.024 * Math.sin(t * 0.73);
  pose[15].z -= 0.105;
  if (!game) {
    const stretch = Math.max(0, Math.sin(t * 0.41)) ** 9;
    const cross = Math.max(0, Math.cos(t * 0.36)) ** 6;
    pose[15].lerp(V(0.046, 0.488, 0.497), cross);
    pose[16].lerp(V(0.088, 0.394, 0.64), cross);
    pose[14].lerp(V(-0.36, 0.676, 0.34), cross);
    for (let j of [9, 17]) {
      const sign = j === 9 ? 1 : -1;
      pose[j + 1].lerp(V(sign * 0.35, 1.21, 0.02), stretch);
      pose[j + 2].lerp(V(sign * 0.26, 1.458, 0.04), stretch);
      pose[j + 3].lerp(V(sign * 0.23, 1.548, 0.081), stretch);
    }
  }
  const q = base.map((p, i) => p.lerp(pose[i], s));
  v.render(q, false, t);
  v.head.rotation.y += game ? 0 : 0.43 * Math.sin(t * 0.63) * s;
  v.head.rotation.x += game ? 0.32 : 0.053 * Math.sin(t * 0.39);
}
export function followShot(cam, pos, aim, k) {
  const q = cam.quaternion.clone();
  cam.position.lerp(pos, k);
  cam.lookAt(aim);
  cam.quaternion.slerpQuaternions(q, cam.quaternion.clone(), k);
}
export function bar(id = "choices") {
  let el = $(id);
  if (!el) {
    el = document.createElement("div");
    el.className = "bar";
    el.id = id;
    el.hidden = true;
    document.body.append(el);
  }
  return {
    el,
    hide() {
      el.hidden = true;
      el.replaceChildren();
    },
    show(title, options) {
      el.hidden = false;
      el.replaceChildren();
      const b = document.createElement("b");
      b.textContent = title;
      el.append(b);
      for (let [label, fn] of Object.entries(options)) {
        const o = document.createElement("button");
        o.textContent = label;
        o.onclick = fn;
        el.append(o);
      }
    },
  };
}
export function walkPose(v, t, a, b, k) {
  const diff = b.clone().sub(a),
    distance = diff.length();
  v.root.position.lerpVectors(a, b, k);
  if (distance > 0.001) steer(v.root, Math.atan2(diff.x, diff.z), 0.46);
  const q = v.stride((k * distance) / 1.32),
    idle = v.idle(t),
    w = ramp(k, 0, 0.09) * (1 - ramp(k, 0.92, 1));
  v.render(
    idle.map((p, i) => p.lerp(q[i], w)),
    false,
    t,
  );
}
export function attachPhone(parent) {
  const phone = group(parent, 0, 0.995, 0.4);
  phone.rotation.x = -0.73;
  box(phone, 0x111726, 0, 0, 0, 0.159, 0.084, 0.012, 0.006);
  box(phone, lit(0x5ee9ff), 0, 0, -0.007, 0.146, 0.072, 0.003);
  sign(phone, "Λ M", 0, 0, 0.007, 0.094, 0.059);
  phone.visible = false;
  return phone;
}
