import * as T from "three";
import { V, ease, group, pi, box, sign, lit, glow, rand, ring } from "./shapes";
import {
  bar,
  walkPose,
  followShot,
  reach,
  ramp,
  steer,
  motion,
  $,
} from "./actions";
import { perform } from "./performance";
import { reader, problems } from "./reader";
import { display } from "./portfolio";
import { projects } from "./projects";
import { on, unlock, discover } from "./records";
import { fx, music } from "./sound";
export function studioActions({
  office,
  director,
  cam,
  renderer,
  setMode,
  ready,
  preview,
  enter,
  arrive,
}) {
  const env = director.env,
    v = office.visitor,
    root = v.root,
    ui = bar("studioBar"),
    ambient = office.room.children.find((o) => o.isHemisphereLight),
    screen = office.monitor.children.find((o) => o.material?.map && o.isMesh);
  let veil = null,
    action = null,
    stage = "",
    start = 0,
    reading,
    bookHome,
    dim,
    view,
    room,
    held = false,
    dream,
    books,
    light,
    steps;

  const change = (value) => {
    stage = value;
    start = performance.now() / 1000;
    steps = -1;
    document.body.dataset.action = value;
  };
  function finish() {
    if (!action) return;
    if (bookHome) replace();
    if (action.pillow) {
      action.pillow.position.set(action.s * 1.01, 0.955, -3.383);
      action.pillow.rotation.x = 0;
    }
    if (room) {
      room.endWall.visible = true;
      room.root.removeFromParent();
      room.root.position.set(0, 0, 0);
      room = null;
    }
    env.hinge.rotation.y = env.handle.rotation.z = 0;
    if (dream) {
      veil.visible = false;
      dream.visible = false;
      books.forEach(([o, p]) => {
        o.position.copy(p);
        o.rotation.x = 0;
      });
    }
    $("flash").style.opacity = 0;
    if ($("reader")) $("reader").hidden = true;
    root.rotation.set(0, 0, 0);
    ambient.intensity = dim;
    office.deskLight.intensity = light;
    screen.material.color.setScalar(1);
    office.sleeping = false;
    music(-1);
    cam.fov = view.fov;
    cam.updateProjectionMatrix();
    ui.hide();
    action = bookHome = null;
    director.reset();
    setMode("studio");
    change("");
  }
  on("studioAction", ({ key, data }) => {
    if (!ready() || action) return;
    action = { key, ...data };
    dim = ambient.intensity;
    light = office.deskLight.intensity;
    view = {
      fov: cam.fov,
      pos: cam.position.clone(),
      rotation: cam.quaternion.clone(),
    };
    setMode("storyAction");
    if (key === "object") {
      discover("curious", "object" + data.i);
      fx("tap");
      change("inspect");
      return;
    }
    if (key === "gallery") {
      room = preview();
      room.endWall.visible = false;
      room.root.visible = true;
      room.root.position.set(-3.395, 0, -18.52);
      office.room.add(room.root);
    }
    if (key === "book") {
      reading ??= reader(renderer, () => {
        change("out");
        fx("chair");
        ui.show("", { Cancel: finish });
      });
      bookHome = {
        parent: data.book.parent,
        p: data.book.position.clone(),
        s: data.book.scale.clone(),
      };
    }
    fx("chair");
    change("out");
    ui.show("", { Cancel: finish });
  });
  function replace() {
    const b = action.book;
    bookHome.parent.add(b);
    b.position.copy(bookHome.p);
    b.rotation.set(0, 0, 0);
    b.scale.copy(bookHome.s);
    held = false;
  }
  function grasp() {
    held = true;
    v.limbs[0].hand.add(action.book);
    action.book.position.set(0.01, -0.065, 0.09);
    action.book.rotation.set(0, pi * 0.5, -pi * 0.5);
    fx("cloth");
  }
  function nap(t, k, wake = 0) {
    const { s, pillow } = action;
    const seated = ramp(k, 0.04, 0.39),
      lie = ramp(k, 0.39, 0.96);
    root.position.set(
      s * (0.305 - 0.27 * lie),
      0.25 * seated,
      -2.683 - 0.437 * seated,
    );
    steer(root, 0, 0.37);
    pillow.rotation.x = -1.23 * ramp(k, 0, 0.38);
    pillow.position.set(
      s * (1.01 - 0.086 * seated),
      0.955 - 0.131 * seated,
      -3.383 + 0.268 * seated,
    );
    const standing = v.idle(t),
      sit = v.seated(t, 0, 0, false, false),
      rest = v.idle(t);
    const pose = standing.map((p, i) => {
      const b = rest[i].clone();
      const dest = V(
        s * (b.y - 0.837),
        0.69 - s * b.x * 0.57,
        0.029 + b.z * 0.59,
      );
      if (i === 3 || i === 4) dest.y += 0.088;
      if (i < 5) dest.y += 0.009 * Math.sin(t * 2);
      if ([6, 7, 8, 14, 15, 16].includes(i)) dest.y -= 0.075;
      if ([6, 14].includes(i)) dest.z += 0.103;
      return p.lerp(sit[i], seated).lerp(dest, lie);
    });
    const hold = ramp(k, 0, 0.122) * (1 - ramp(k, 0.16, 0.36));
    reach(pose, v, pillow.position, hold, s < 0 ? 1 : 0);
    if (wake)
      reach(
        pose,
        v,
        root.localToWorld(pose[3].clone().add(V(0.047, 0.064, 0.139))),
        wake,
      );
    v.render(pose, false, t);
    v.head.rotation.z = -s * lie * 1.47;
    v.head.rotation.x += 0.1 * lie * Math.cos(0.41 * t);
    v.expression(lie * (1 - wake), wake, 0.04);
    ambient.intensity = dim * (1 - 0.61 * lie);
    office.deskLight.intensity = light * (1 - 0.75 * lie);
    screen.material.color.setScalar(1 - 0.86 * lie);
    office.sleeping = lie > 0.98;
  }
  function startDream() {
    if (!dream) {
      dream = group(office.room);
      const r = rand(63);
      // Separate sky shell fades across the whole room before the camera enters the tunnel.
      veil = new T.Mesh(
        new T.SphereGeometry(6, 32, 18),
        new T.ShaderMaterial({
          uniforms: { phase: { value: 0 }, fade: { value: 0 } },
          transparent: true,
          depthTest: false,
          depthWrite: false,
          side: T.BackSide,
          vertexShader:
            "varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
          fragmentShader: `uniform float phase;uniform float fade;varying vec3 ray;
       void main(){
        vec3 d=normalize(ray);vec2 p=d.xy/(.21+abs(d.z));
        float r=length(p);float a=atan(p.y,p.x);
        float arms=sin(5.*a+13.*r-phase*4.)*.5+.5;
        float core=pow(max(0.,1.-r),10.);
        vec3 c=mix(vec3(.067,.04,.21),vec3(.39,.23,.52),arms*.8)+core*vec3(1.,.89,.47);
        vec2 grid=vec2(a*20.,r*34.-phase*12.);
        float spark=fract(sin(dot(floor(grid),vec2(32.84,5.27)))*6894.81);
        c+=vec3(.64,.82,1.)*smoothstep(.71,1.,spark)*(1.-smoothstep(.0,.114,length(fract(grid)-.5)));
        gl_FragColor=vec4(c,fade);
       }`,
        }),
      );
      veil.renderOrder = 380;
      office.room.add(veil);
      dream.renderOrder = 400;
      const points = new T.BufferGeometry().setAttribute(
        "position",
        new T.Float32BufferAttribute(
          Array.from({ length: 2700 }, () => r() * 6 - 3),
          3,
        ),
      );
      dream.add(
        new T.Points(
          points,
          new T.PointsMaterial({ size: 0.019, color: 0xffecd9 }),
        ),
      );
      for (let i = 0; i < 29; i++)
        sign(
          dream,
          ["JS", "</>", "λ", "✦", "{}", "01", "∞", "AI"][i % 8],
          r() * 3 - 1.5,
          r() * 1.9 - 1,
          r() * 1.7 - 0.85,
          0.164,
          0.098,
          ["#ffd897", "#86f3fb", "#e5cdff"][i % 3],
        );
      for (let i = 0; i < 17; i++)
        ring(
          dream,
          lit(i % 2 ? 0xa1eeff : 0xffc888),
          0,
          0,
          -i * 0.31,
          0.36 + i * 0.017,
          0.003,
        );
      for (let s of [-1, 1])
        glow(dream, 0xffd5ee, s * 0.58, 0, -0.4, 2.61, 1.84, 0.57);
      books = env.loft.children
        .filter((o) => o.userData.hint?.includes("Read"))
        .map((o) => [o, o.position.clone()]);
    }
    dream.traverse((o) => {
      if (!o.material) return;
      o.renderOrder = 410;
      if (!o.userData.cloud) {
        o.material = o.material.clone();
        o.userData.cloud = true;
      }
      o.material.transparent = true;
      o.material.depthTest = o.material.depthWrite = false;
    });
    dream.visible = veil.visible = true;
    ui.hide();
    change("dream");
    fx("energy");
  }
  function project() {
    const { i } = action,
      [name, category, copy, stack, url, other] = projects[i];
    const features = [
      "Admissions · Results · AI helpdesk",
      "Cash flow · Shared bills · Widgets",
      "Itineraries · Reservations · Reviews",
      "POS · Inventory · GST billing",
      "Memories · Calendar · Autofill",
      "Live quizzes · Brackets · ELO",
      "Semantic search · Ranking · Interviews",
    ][i];
    display(
      "quick",
      name,
      "<small>" +
        category +
        " &nbsp; / &nbsp; " +
        (i > 4 ? "In development" : "Live project") +
        "</small><p>" +
        problems[i] +
        "</p><h3>My solution</h3><p>" +
        copy +
        "</p><p>" +
        features +
        "</p><small>My work</small><p>" +
        [
          "Full-stack development, deployment and maintenance",
          "Android development and offline data storage",
          "Booking platform and companion admin app",
          "Retail software and data synchronization",
          "Mobile app and native widgets",
          "Real-time quiz and tournament systems",
          "AI candidate matching and interview workflows",
        ][i] +
        "</p><small>" +
        stack +
        '</small><div class="choices"><a href="' +
        url +
        '" target="_blank" rel="noopener">Visit project ↗</a> ' +
        (other
          ? '<a href="' +
            other[1] +
            '" target="_blank" rel="noopener">' +
            other[0] +
            " ↗</a>"
          : "") +
        '<br><button id="projectJump">Explore project world →</button></div>',
    );
    $("projectJump").onclick = () => {
      $("sheet").close();
      finish();
      enter(i);
    };
    change("detail");
  }
  addEventListener("keydown", (e) => {
    if (action && e.key === "Escape" && !$("sheet").open) {
      if (stage === "read") $("putAway").click();
      else if (stage === "sleep") change("wake");
      else finish();
    }
  });
  function update(t, dt) {
    const { key, point, book } = action;
    const u = (t - start) * (motion() ? 1 : 3.6),
      alpha = motion() ? 1 - Math.exp(-dt * 5.86) : 1;
    env.animate(t, false);
    if (key === "object") {
      const dest = point
        .clone()
        .add(V(-Math.sign(point.x) * 0.64, 0.12, point.z < -2 ? 1.54 : 0.091));
      followShot(cam, dest, point, alpha);
      if (stage === "inspect" && u > 0.66) project();
      if (stage === "detail" && !$("sheet").open) finish();
      return;
    }
    const s = key === "gallery" ? -1 : 1;
    const end =
      key === "gallery"
        ? V(-3.39, 0, -3.414)
        : key === "book"
          ? V(bookHome.p.x + 0.211, 0, -3.095)
          : V(action.s * 0.305, 0, -2.683);
    let eye = V(1.44, 1.93, 1.02),
      aim = root.position.clone().add(V(0, 1.12, 0));
    if (stage === "out" || stage === "return") {
      const returning = stage === "return",
        k = Math.min(1, u / 1.52);
      perform(
        office,
        t,
        0.15 + 0.4 * (returning ? 1 - k : k),
        false,
        -1,
        0,
        -1,
        false,
        s,
      );
      root.rotation.y *= s;
      eye = V(1.94, 1.84, -2.11);
      if (k === 1) {
        if (returning) {
          if (held) {
            change("read");
            ui.hide();
            reading.open(action.volume);
          } else {
            finish();
            return;
          }
        } else change(held ? "shelve" : "shelf");
      }
    } else if (stage === "shelf" || stage === "shelve" || stage === "back") {
      const path = [
        V(0, 0, -0.229),
        V(0.91 * s, 0, -0.472),
        V(1.04 * s, 0, -2.065),
        end.clone().setZ(-2.39),
        end,
      ];
      if (stage === "back") path.reverse();
      let d = u * 1.71,
        i = 0;
      while (i < 4 && d >= path[i].distanceTo(path[i + 1])) {
        d -= path[i].distanceTo(path[i + 1]);
        i++;
      }
      if (i === 4) {
        root.position.copy(path[4]);
        if (stage === "back") change("return");
        else change({ book: "pick", rest: "lie", gallery: "handle" }[key]);
      } else {
        if (Math.floor(u * 2.6) > steps) {
          steps++;
          fx("step");
        }
        walkPose(
          v,
          t,
          path[i],
          path[i + 1],
          d / path[i].distanceTo(path[i + 1]),
        );
      }
    } else if (stage === "pick") {
      steer(root, pi, 0.47);
      const q = v.idle(t),
        grab = ramp(u, 0, 0.79) * (1 - ramp(u, 0.98, 1.57));
      reach(q, v, bookHome.p.clone().add(V(0, 0, 0.137)), grab);
      v.render(q, false, t);
      if (u > 0.78 && !action.switched) {
        held ? replace() : grasp();
        action.switched = true;
      }
      if (u > 1.62) {
        action.switched = false;
        change("back");
      }
    } else if (stage === "handle") {
      steer(root, pi, 0.44);
      const q = v.idle(t);
      env.handle.rotation.z =
        0.31 * ramp(u, 0.62, 0.91) * (1 - ramp(u, 1.1, 1.3));
      env.hinge.rotation.y = pi * 0.49 * ramp(u, 0.91, 1.97);
      reach(
        q,
        v,
        env.handle.getWorldPosition(V()),
        ramp(u, 0.04, 0.68) * (1 - ramp(u, 1, 1.43)),
        1,
      );
      v.render(q, false, t);
      if (u > 0.88 && !action.open) {
        action.open = true;
        fx("open");
      }
      if (u > 1.95) {
        change("cross");
        ui.hide();
      }
    } else if (stage === "cross") {
      const k = ramp(u, 0, 3.29);
      walkPose(v, t, end, V(-3.395, 0, -12.87), k);
      room.animate(t);
      if (u > 3.33) {
        finish();
        arrive(7);
        return;
      }
    } else if (stage === "read") {
      const readingPose = v.seated(t, 0, 0, false, false);
      for (const j of [11, 12, 19, 20]) readingPose[j].y += 0.085;
      v.render(readingPose, true, t);
      v.head.rotation.x = 0.34 + 0.044 * Math.sin(t);
      eye = V(0.476, 1.53, -0.551);
      aim = V(0.08, 0.93, 0.52);
    } else {
      const k =
        stage === "lie"
          ? ramp(u, 0, 3.07)
          : stage === "wake"
            ? 1 - ramp(u, 0.36, 3.243)
            : 1;
      nap(t, k, stage === "wake" ? Math.sin(pi * Math.min(1, u / 1.4)) : 0);
      if (stage === "lie" && u > 3.11) {
        music(7);
        change("sleep");
        ui.show("Even creators need a little rest.", {});
      }
      if (stage === "sleep" && u > 1.22 && !ui.el.querySelector("button")) {
        ui.show("While he dreams, you can explore his world.", {
          "Enter his dream": startDream,
          "Wake him up": () => {
            change("wake");
            ui.hide();
            fx("cloth");
          },
        });
      }
      if (stage === "wake" && u > 3.26) {
        music(-1);
        change("back");
      }
      eye = V(-action.s * 0.43, 2.13, -0.83);
      aim = V(0, 0.88, -3.21);
      if (stage === "dream") {
        const k = ramp(u, 0, 4.05);
        veil.position.copy(cam.position);
        veil.material.uniforms.phase.value = u;
        veil.material.uniforms.fade.value = ramp(u, 0.72, 1.89);
        dream.position.set(action.s * 0.71, 1.304, -3.03 + 3.38 * k);
        dream.traverse((o) => {
          if (o.material)
            o.material.opacity = (o.isSprite ? 0.37 : 0.78) * ramp(u, 0, 0.86);
        });
        dream.rotation.z = k * 3.1;
        dream.scale.setScalar(0.08 + 1.26 * ramp(u, 0, 1.52));
        books.forEach(([o, p], i) => {
          o.position.copy(p).add(V(-k * 3, k * (i % 3) * 0.459, k));
          o.rotation.x = k * i;
        });
        $("flash").style.opacity = ramp(u, 2.64, 4);
        eye.lerp(V(action.s * 0.71, 1.304, -2.03), ramp(u, 0, 1.86));
        aim.lerp(V(action.s * 0.71, 1.304, -3.82), ramp(u, 0, 1.86));
        if (u > 4.06) {
          finish();
          arrive();
          $("flash").style.opacity = 1;
          unlock("dream");
          return;
        }
      }
    }
    if (["shelf", "back", "shelve", "pick", "handle"].includes(stage)) {
      const p = root.position;
      eye.set(
        T.MathUtils.clamp(p.x - s * 1.34, -3.74, 3.74),
        1.994,
        p.z + 2.149,
      );
      aim.copy(p).add(V(0, 1.16, 0));
    }
    if (stage === "cross") {
      const pass = ramp(u, 1.54, 3.36);
      eye.set(
        -3.394,
        1.63 + 1.22 * pass,
        root.position.z + 1.948 + 5.252 * pass,
      );
      aim.set(-3.395, 1.47 + 0.57 * pass, root.position.z - 1.45 * (1 - pass));
    }
    cam.fov += (Math.max(52, Math.min(84, 46 / cam.aspect)) - cam.fov) * alpha;
    cam.updateProjectionMatrix();
    followShot(cam, eye, aim, alpha);
  }
  return {
    update,
    draw(t) {
      if (stage === "read") reading.draw(t);
    },
  };
}
