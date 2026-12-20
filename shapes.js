import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  pi = Math.PI,
  tau = 2 * pi,
  clamp = (t) => Math.min(1, Math.max(0, t)),
  ease = (t) => {
    t = clamp(t);
    return t * t * (3 - 2 * t);
  };
export function place(p, m, x, y, z) {
  p.add(m);
  m.position.set(x, y, z);
  return m;
}
export const group = (p, x = 0, y = 0, z = 0) =>
  place(p, new T.Group(), x, y, z);
const materials = new Map();
export function mat(c) {
  if (c.isMaterial) return c;
  if (!materials.has(c))
    materials.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.76 }));
  return materials.get(c);
}
export function lit(c) {
  if (!materials.has("L" + c))
    materials.set("L" + c, new T.MeshBasicMaterial({ color: c }));
  return materials.get("L" + c);
}
export function mesh(p, g, c, x, y, z) {
  let o = place(p, new T.Mesh(g, mat(c)), x, y, z);
  o.castShadow = o.receiveShadow = !o.material.isMeshBasicMaterial;
  return o;
}
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 24, 16),
  rock = new T.DodecahedronGeometry(1, 0);
export function box(p, c, x, y, z, w, h, d, r = 0) {
  const o = mesh(
    p,
    r ? new RoundedBoxGeometry(w, h, d, 2, r) : cube,
    c,
    x,
    y,
    z,
  );
  if (!r) o.scale.set(w, h, d);
  return o;
}
export function ell(p, c, x, y, z, w, h, d, flat = false) {
  const o = mesh(p, flat ? rock : sphere, c, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
export function cyl(p, c, x, y, z, r, h, t = r, n = 24) {
  return mesh(p, new T.CylinderGeometry(t, r, h, n), c, x, y, z);
}
export function rod(p, c, a, b, r, t = r, n = 12) {
  const v = b.clone().sub(a),
    m = a.clone().lerp(b, 0.5);
  let o = cyl(p, c, ...m, r, v.length(), t, n);
  o.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize());
  return o;
}
export function curve(p, c, points, r) {
  return mesh(
    p,
    new T.TubeGeometry(new T.CatmullRomCurve3(points), 32, r, 8, false),
    c,
    0,
    0,
    0,
  );
}
export function ring(p, c, x, y, z, r, t = 0.02) {
  return mesh(p, new T.TorusGeometry(r, t, 8, 64), c, x, y, z);
}
export function canvas(w, h, draw) {
  let el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  let ctx = el.getContext("2d");
  draw(ctx, w, h);
  let map = new T.CanvasTexture(el);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
export function plane(p, map, x, y, z, w, h) {
  return mesh(
    p,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    x,
    y,
    z,
  );
}
export function sign(p, text, x, y, z, w, h, color = "#fff4d2", bg = null) {
  const W = 768,
    H = Math.round((W * h) / w);
  return plane(
    p,
    canvas(W, H, (ctx) => {
      if (bg) {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.fillStyle = color;
      ctx.font = "bold " + Math.round(H * 0.66) + "px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, W / 2, H * 0.54, W * 0.94);
    }),
    x,
    y,
    z,
    w,
    h,
  );
}
const haze = canvas(128, 128, (c) => {
  let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#fff");
  g.addColorStop(0.3, "#ffffff65");
  g.addColorStop(1, "#ffffff00");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
export function contactShadow(parent, w, h, opacity = 0.54) {
  const shade = plane(parent, haze, 0, 0.018, 0, w, h);
  shade.rotation.x = -pi / 2;
  shade.material.color.set(0x130c1d);
  shade.material.opacity = opacity;
  shade.renderOrder = 1;
  shade.raycast = () => {};
  return shade;
}
export function glow(p, c, x, y, z, w, h = w, opacity = 0.5) {
  const o = place(
    p,
    new T.Sprite(
      new T.SpriteMaterial({
        color: c,
        map: haze,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        opacity,
      }),
    ),
    x,
    y,
    z,
  );
  o.scale.set(w, h, 1);
  return o;
}
export function rand(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
