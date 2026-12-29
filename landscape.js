import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  V,
  pi,
  tau,
  group,
  mesh,
  box,
  cyl,
  rod,
  ell,
  ring,
  lit,
  glow,
  rand,
  place,
} from "./shapes";
// Bake static scenery into vertex-colored chunks. Leave lights, signs and articulated parts independent.
const paint = [
  new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.87 }),
  new T.MeshBasicMaterial({ vertexColors: true }),
];
export function bake(root, shadow = true, surface = paint[0]) {
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert(),
    sets = [[], []],
    objects = [];
  root.traverse((o) => {
    if (
      !o.isMesh ||
      o.material.map ||
      o.material.transparent ||
      o.material.vertexColors
    )
      return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    g.deleteAttribute("uv");
    let a = new Float32Array(g.attributes.position.count * 3);
    for (let j = 0; j < a.length; j += 3) o.material.color.toArray(a, j);
    g.setAttribute("color", new T.BufferAttribute(a, 3));
    sets[+!!o.material.isMeshBasicMaterial].push(g);
    objects.push(o);
  });
  objects.forEach((o) => o.removeFromParent());
  sets.forEach((s, i) => {
    if (s.length) {
      let o = mesh(root, mergeGeometries(s), i ? paint[1] : surface, 0, 0, 0);
      o.castShadow = !i && shadow;
      o.receiveShadow = !i;
    }
  });
}
export const night = [0x283666, 0xf5a27b, 0x94adc3];
export function landscape(g, sky = night, seed = 5) {
  const r = rand(seed),
    horizon = group(g);
  const dome = mesh(
    horizon,
    new T.SphereGeometry(315, 48, 40),
    new T.ShaderMaterial({
      side: T.BackSide,
      uniforms: {
        zenith: { value: new T.Color(sky[0]) },
        sundown: { value: 0 },
        solarDirection: { value: V(-1, 0.39, -0.35) },
        haze: { value: new T.Color(sky[1]) },
      },
      vertexShader:
        "varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 v;uniform vec3 zenith,haze,solarDirection;uniform float sundown;void main(){vec3 d=normalize(v);float t=smoothstep(-.08,.67,d.y);vec3 c=mix(haze,zenith,pow(t,.65));c=mix(c,mix(vec3(1.,.193,.085),vec3(.024,.009,.067),smoothstep(-.04,.44,d.y)),sundown);float sun=distance(d,normalize(solarDirection));c+=vec3(1.,.57,.19)*(.27*exp(-sun*6.)+.45*exp(-sun*25.)+1.7*(1.-smoothstep(.081,.084,sun)));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
    0,
    0,
    0,
  );
  dome.castShadow = dome.receiveShadow = false;
  const range = group(horizon);
  for (let j = 0; j < 67; j++) {
    let a = r() * tau,
      d = 85 + r() * 72,
      x = Math.sin(a) * d,
      z = Math.cos(a) * d,
      h = (22 + r() * 54) * (x < 0 && Math.abs(z - 0.31 * x) < 29 ? 0.32 : 1);
    const m = group(range, x, -10, z);
    m.rotation.y = a;
    cyl(
      m,
      j % 2 ? 0x52678b : 0x604f77,
      0,
      h / 2,
      0,
      12 + r() * 19,
      h,
      1 + r() * 5,
      7,
    );
    if (h > 53) cyl(m, 0xffebce, 0, h * 0.91, 0, 7, h * 0.22, 1, 7);
  }
  for (let i = 0; i < 26; i++) {
    let a = r() * tau,
      x = Math.cos(a) * 123,
      z = Math.sin(a) * 123,
      y = 26 + r() * 38;
    for (let j = 0; j < 6; j++)
      ell(
        range,
        lit(0xffd7c4),
        x + r() * 19,
        y + r() * 2,
        z + r() * 4,
        3 + r() * 6,
        1 + r() * 1.7,
        3,
        true,
      );
  }
  for (let j = 0; j < 360; j++) {
    let a = r() * tau;
    ell(
      range,
      lit(0xfff6c9),
      Math.cos(a) * 140,
      35 + r() * 140,
      Math.sin(a) * 140,
      0.105,
      0.105,
      0.105,
      true,
    );
  }
  bake(range, false);
  const water = mesh(
    g,
    new T.PlaneGeometry(500, 500),
    new T.MeshPhongMaterial({ color: sky[2], shininess: 25 }),
    0,
    -1.6,
    0,
  );
  water.rotation.x = -pi / 2;
  water.castShadow = false;
  const sun = place(g, new T.DirectionalLight(0xffdeaf, 2.1), -26, 42, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -53,
    right: 53,
    top: 53,
    bottom: -53,
    near: 0.5,
    far: 128,
  });
  sun.shadow.normalBias = 0.028;
  sun.shadow.bias = -0.00017;
  const fill = new T.HemisphereLight(0xffedf9, 0xac9cc5, 1.69);
  g.add(fill);
  horizon.userData.lighting = {
    sun,
    fill,
    water,
    skySun: dome.material.uniforms.solarDirection,
  };
  horizon.userData.sundown = (amount) => {
    dome.material.uniforms.sundown.value = amount;
    sun.intensity = 2.1 - 1.49 * amount;
    sun.color.setRGB(1, 0.731 - 0.34 * amount, 0.429 - 0.26 * amount);
  };
  return horizon;
}
export function tree(p, x, z, s, blossom, r, autumn = false) {
  const g = group(p, x, 0, z);
  g.scale.setScalar(s);
  const bark = 0x623e40;
  cyl(g, bark, 0, 1.46, 0, 0.25, 3, 0.12, 8);
  for (let i = 0; i < 6; i++) {
    let a = i * 2.4,
      px = Math.sin(a) * 1.03,
      pz = Math.cos(a) * 1.03,
      h = 2.9 + r() * 1.6;
    rod(g, bark, V(0, 1.3 + i * 0.16, 0), V(px, h, pz), 0.117, 0.061, 6);
    const colors = blossom
      ? [0xed7987, 0xffb094, 0xffcada]
      : autumn
        ? [0xf18543, 0xf6b94d, 0xe35a34]
        : [0x1c7363, 0x498766, 0x9dbc64];
    ell(
      g,
      colors[i % 3],
      px,
      h,
      pz,
      1 + r() * 0.6,
      0.8 + r() * 0.64,
      1.21,
      true,
    );
  }
  return g;
}
export function pine(p, x, z, s) {
  const g = group(p, x, 0, z);
  g.scale.setScalar(s);
  cyl(g, 0x774442, 0, 0.91, 0, 0.14, 1.82, 0.1, 7);
  for (let k = 0; k < 3; k++)
    cyl(
      g,
      [0x185355, 0x287263, 0x408975][k],
      0,
      1.72 + k * 0.84,
      0,
      1.2 - 0.21 * k,
      2.29,
      0,
      8,
    );
}
export function lamp(p, x, z) {
  cyl(p, 0x283349, x, 1.27, z, 0.087, 2.54, 0.049, 8);
  cyl(p, 0xd4934f, x, 0.2, z, 0.17, 0.4, 0.13, 8);
  cyl(p, lit(0xffe592), x, 2.62, z, 0.147, 0.52, 0.2, 8);
  cyl(p, 0x283349, x, 2.985, z, 0.31, 0.21, 0.048, 8);
  glow(p, 0xffaf50, x, 2.64, z, 2, 2, 0.57);
}
export function circle(p, c, r, w, y = 0.025) {
  const o = mesh(p, new T.RingGeometry(r - w / 2, r + w / 2, 128), c, 0, y, 0);
  o.rotation.x = -pi / 2;
  return o;
}
export function balloon(p, x, y, z, c) {
  const g = group(p, x, y, z);
  ell(g, c, 0, 0, 0, 2.62, 3.26, 2.62);
  for (let k = 0; k < 8; k++) {
    let a = (k * pi) / 4;
    ell(
      g,
      0xffc67c,
      Math.sin(a) * 1.46,
      0,
      Math.cos(a) * 1.46,
      1.21,
      2.81,
      1.21,
    );
  }
  cyl(g, 0x854531, 0, -4.1, 0, 0.67, 1.14, 0.88, 8);
  for (let s of [-1, 1])
    rod(g, 0x473234, V(s * 0.6, -4, 0), V(s * 1.38, -2.1, 0), 0.054);
  bake(g);
  return g;
}
