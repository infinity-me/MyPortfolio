import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { V, pi, clamp } from "./shapes";
import { profile, earned } from "./records";
import { fx } from "./sound";
import { route } from "./route";
export function controller(camera, actor, canvas, playing) {
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.16;
  controls.minDistance = 2.1;
  controls.maxDistance = 13;
  controls.maxPolarAngle = pi * 0.488;
  controls.minPolarAngle = 0.19;
  controls.enabled = false;
  controls.target.set(0, 1.2, 0);
  const keys = new Set(),
    stick = document.getElementById("stick"),
    thumb = stick.firstElementChild;
  let axis = V(),
    velocity = V(),
    p = actor.root.position,
    vertical = 0,
    walked = 0,
    zoom = 6.8,
    limited = false,
    overview = false,
    destination = null;
  let waypoints = [],
    heading = null;
  let orbitX = 0,
    orbitY = 0,
    done = null,
    gentle = false,
    ground = 0;
  function reset() {
    orbitX = orbitY = 0;
    done = null;
    gentle = false;
    keys.clear();
    axis.setScalar(0);
    thumb.style.transform = "";
    velocity.setScalar(0);
    destination = null;
    waypoints = [];
    heading = null;
  }
  function jump() {
    if (playing() && p.y < ground + 0.001 && vertical === 0) {
      vertical = 6;
      fx("step");
    }
  }
  addEventListener("keydown", (e) => {
    if (!playing()) return;
    if (e.code.startsWith("Arrow")) e.preventDefault();
    if (e.code === "Space") {
      e.preventDefault();
      if (!e.repeat) jump();
    }
    keys.add(e.code);
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", reset);
  document.getElementById("jump").onpointerdown = jump;
  function drag(e) {
    const b = stick.getBoundingClientRect();
    axis
      .set(e.clientX - b.x - b.width / 2, 0, e.clientY - b.y - b.height / 2)
      .multiplyScalar(1 / 40)
      .clampLength(0, 1);
    thumb.style.transform =
      "translate(" + axis.x * 34 + "px," + axis.z * 34 + "px)";
  }
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId);
    drag(e);
  };
  stick.onpointermove = (e) => {
    if (stick.hasPointerCapture(e.pointerId)) drag(e);
  };
  stick.onlostpointercapture = reset;
  function follow(angle = 0, dist = 6.8) {
    overview = false;
    destination = null;
    controls.maxDistance = 13;
    controls.minDistance = 2.1;
    zoom = dist;
    limited = false;
    controls.target.copy(p).y += 2.04;
    camera.position
      .copy(controls.target)
      .add(V(Math.sin(angle) * dist, dist * 0.112, Math.cos(angle) * dist));
    controls.update();
  }
  function spawn(where, angle, dist = 6.8) {
    reset();
    vertical = 0;
    ground = where.y;
    p.copy(where);
    actor.root.rotation.y = angle + pi;
    controls.enabled = true;
    camera.fov = 55;
    camera.updateProjectionMatrix();
    follow(angle, dist);
  }
  function aerial() {
    reset();
    overview = true;
    controls.minDistance = 15;
    controls.maxDistance = 155;
    controls.target.set(0, 0, 0);
    camera.position.set(0, Math.min(139, 74 / Math.min(1, camera.aspect)), 38);
    controls.update();
  }
  function move(dt, t, world) {
    const has = (...opts) => Number(opts.some((k) => keys.has(k)));
    const sensitivity = Number(
      document.getElementById("sensitivity")?.value || 1,
    );
    orbitX = T.MathUtils.damp(
      orbitX,
      (has("ArrowLeft") - has("ArrowRight")) * 1.89 * sensitivity,
      10,
      dt,
    );
    orbitY = T.MathUtils.damp(
      orbitY,
      (has("ArrowDown") - has("ArrowUp")) * 1.31 * sensitivity,
      10,
      dt,
    );
    if (Math.abs(orbitX) + Math.abs(orbitY) > 0.001) {
      let sphere = new T.Spherical().setFromVector3(
        camera.position.clone().sub(controls.target),
      );
      sphere.theta += orbitX * dt;
      sphere.phi = T.MathUtils.clamp(
        sphere.phi + orbitY * dt,
        controls.minPolarAngle,
        controls.maxPolarAngle,
      );
      camera.position.setFromSpherical(sphere).add(controls.target);
      controls.update();
    }
    let x = has("KeyD") - has("KeyA") + axis.x,
      z = has("KeyS") - has("KeyW") + axis.z;
    const input = Math.hypot(x, z);
    if (
      overview &&
      profile.preference.free &&
      earned("master") &&
      world.limit > 50
    ) {
      const move = V(x, 0, z)
        .applyAxisAngle(V(0, 1, 0), controls.getAzimuthalAngle())
        .multiplyScalar(28 * dt);
      move.y = (has("Space") - has("ShiftLeft", "ShiftRight")) * 18 * dt;
      const delta = controls.target
        .clone()
        .add(move)
        .clamp(V(-70, 0, -70), V(70, 49, 70))
        .sub(controls.target);
      controls.target.add(delta);
      camera.position.add(delta);
      controls.minDistance = 2.1;
      controls.update();
      actor.update(dt, t);
      return;
    }
    if (input > 0.06) {
      done = null;
      destination = null;
      waypoints = [];
      heading = null;
      if (overview) follow(controls.getAzimuthalAngle());
    }
    if (overview) {
      controls.update();
      actor.update(dt, t);
      return;
    }
    const angle = controls.getAzimuthalAngle();
    let wanted = V(x, 0, z)
      .applyAxisAngle(V(0, 1, 0), angle)
      .clampLength(0, 1);
    wanted.multiplyScalar(
      has("ShiftLeft", "ShiftRight") || axis.length() > 0.75 ? 6.25 : 2.12,
    );
    if (destination) {
      wanted.copy(destination).sub(p);
      wanted.y = 0;
      if (wanted.length() < 0.28) {
        destination = waypoints.shift();
        wanted.setScalar(0);
        if (!destination && heading !== null) {
          follow(heading, world.limit > 50 ? 9.1 : 7.26);
          actor.root.rotation.y = heading + pi;
          heading = null;
          velocity.setScalar(0);
        }
      } else {
        const target = Math.atan2(-wanted.x, -wanted.z),
          yaw = target - angle;
        const a =
          angle +
          Math.atan2(Math.sin(yaw), Math.cos(yaw)) * (1 - Math.exp(-dt * 4));
        camera.position
          .copy(controls.target)
          .add(V(Math.sin(a) * zoom, 0.13 * zoom, Math.cos(a) * zoom));
        limited = false;
        const close = gentle && waypoints.length === 0;
        wanted.setLength(
          Math.min(
            close ? 1.13 + Math.max(0, wanted.length() - 1.8) : 5.8,
            5.8,
            wanted.length() * 5,
          ),
        );
      }
    }
    velocity.lerp(wanted, 1 - Math.exp(-dt * 14));
    if (velocity.length() < 0.022) velocity.setScalar(0);
    const old = p.clone();
    p.addScaledVector(velocity, dt);
    vertical -= 16 * dt;
    p.y += vertical * dt;
    if (p.y <= ground) {
      if (vertical < -2) fx("step");
      vertical = 0;
      p.y = ground;
    }
    for (let j = 0; j < 2; j++)
      for (let b of world.blocks) {
        if (p.y - ground > b.h) continue;
        const dx = p.x - b.p.x,
          dz = p.z - b.p.z,
          d = Math.hypot(dx, dz),
          limit = b.r + 0.335;
        if (d < limit && d > 0.0001) {
          p.x += dx * (limit / d - 1);
          p.z += dz * (limit / d - 1);
        }
      }
    const dist = Math.hypot(p.x, p.z);
    if (dist > world.limit) {
      p.x *= world.limit / dist;
      p.z *= world.limit / dist;
    }
    if (world.restricted?.(p.x, p.z)) {
      if (!world.restricted(old.x, p.z)) p.x = old.x;
      else if (!world.restricted(p.x, old.z)) p.z = old.z;
      else {
        p.x = old.x;
        p.z = old.z;
      }
    }
    const floor = world.terrainHeight?.(p.x, p.z) || 0;
    p.y += floor - ground;
    ground = floor;
    const delta = p.clone().sub(old),
      travel = Math.hypot(delta.x, delta.z);
    if (velocity.length() > 0.15) {
      let a = Math.atan2(velocity.x, velocity.z) - actor.root.rotation.y;
      actor.root.rotation.y +=
        Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-dt * 16));
    }
    const speed = travel / Math.max(0.0001, dt);
    if (p.y <= ground + 0.001) {
      walked += travel;
      if (walked > (speed > 3.5 ? 2.52 : 0.7)) {
        walked = 0;
        fx(world.surface?.(p.x, p.z) || "step");
      }
    }
    actor.update(dt, t, speed, p.y > ground + 0.001);
    camera.position.add(delta);
    controls.target.add(delta);
    if (limited)
      camera.position.sub(controls.target).setLength(zoom).add(controls.target);
    controls.update();
    const dir = camera.position.clone().sub(controls.target);
    zoom = dir.length();
    dir.normalize();
    let free = zoom;
    if (world.indoor) {
      for (const [axis, ceiling] of [
        ["y", 7.13],
        ["z", dir.z > 0 ? 16.22 : -10.75],
        ["x", dir.x > 0 ? 7.13 : -7.13],
      ]) {
        const d = (ceiling - controls.target[axis]) / dir[axis];
        if (d > 0) free = Math.min(free, d);
      }
    }
    for (let b of world.blocks) {
      const x = b.p.x - p.x,
        z = b.p.z - p.z,
        l = dir.x * dir.x + dir.z * dir.z;
      let along = (x * dir.x + z * dir.z) / l;
      if (
        along <= 0 ||
        along > zoom + b.r ||
        controls.target.y + dir.y * Math.max(0, along - b.r) > b.h
      )
        continue;
      const across = (x * dir.z - z * dir.x) ** 2 / l;
      if (across < (b.r + 0.1) ** 2)
        free = Math.min(
          free,
          Math.max(1.02, along - Math.sqrt(((b.r + 0.1) ** 2 - across) / l)),
        );
    }
    limited = free < zoom;
    if (limited)
      camera.position.copy(controls.target).addScaledVector(dir, free);
    if (!destination && done) {
      const cb = done;
      done = null;
      cb();
    }
  }
  return {
    get travelling() {
      return !!destination;
    },
    get velocity() {
      return velocity;
    },
    move,
    spawn,
    controls,
    aerial,
    follow,
    reset,
    get overview() {
      return overview;
    },
    walkTo(world, v, facing = null, callback = null, calm = false) {
      reset();
      done = callback;
      gentle = calm;
      waypoints = route(world, p, v);
      destination = waypoints.shift();
      heading = facing;
    },
  };
}
