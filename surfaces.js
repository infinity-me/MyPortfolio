import * as T from "three";
import { rand } from "./shapes";

// A tileable mineral pattern drives albedo, surface relief and microsurface
// roughness. Colour data is sRGB, height and roughness stay in linear space.
const tiles = new Map();
function finish(repeat, paved) {
  const key = repeat + ":" + paved;
  if (tiles.has(key)) return tiles.get(key);
  const n = 256,
    pixels = new Uint8Array(n * n * 4),
    height = new Uint8Array(n * n * 4),
    random = rand(438);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI) / 128,
        b = (j * Math.PI) / 128;
      const grain = random() - 0.5;
      const band = Math.sin(
        2 * a +
          b +
          0.65 * Math.sin(4 * b + a) +
          0.3 * Math.sin(a * 8 - b * 3) +
          grain * 0.13,
      );
      const vein = Math.pow(1 - Math.abs(band), 9);
      const col = (i + 32 * Math.floor(j / 32)) % 64;
      const edge = Math.min(col, 64 - col, j % 32, 32 - (j % 32));
      const seam = paved && edge < 1.6;
      const shade = paved
        ? Math.sin(
            Math.floor(((i + 32 * Math.floor(j / 32)) % 256) / 64) * 2.1 +
              Math.floor(j / 32) * 7,
          ) * 11
        : 0;
      const v = seam
        ? 115 + grain * 26
        : 192 + shade + grain * 22 + vein * 39 + band * 8;
      const h = seam ? 47 : 174 + grain * 29 - vein * 12;
      const k = (i + j * n) * 4;
      pixels[k] = v;
      pixels[k + 1] = v * 0.985;
      pixels[k + 2] = v * 0.97;
      pixels[k + 3] = 255;
      height[k] = height[k + 1] = height[k + 2] = h;
      height[k + 3] = 255;
    }
  const texture = (data) => {
    const t = new T.DataTexture(data, n, n);
    t.generateMipmaps = true;
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  };
  const map = texture(pixels),
    relief = texture(height);
  map.colorSpace = T.SRGBColorSpace;
  const result = { map, bumpMap: relief, roughnessMap: relief };
  tiles.set(key, result);
  return result;
}
export const stone = (color, repeat = 1, paved = false) =>
  new T.MeshStandardMaterial({
    color,
    ...finish(repeat, paved),
    metalness: paved ? 0.045 : 0.14,
    roughness: paved ? 1 : 0.7,
    bumpScale: paved ? 0.045 : 0.013,
  });
export function turf() {
  const n = 256,
    pixels = new Uint8Array(n * n * 4),
    random = rand(1982);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const a = (x * Math.PI) / 128,
        b = (y * Math.PI) / 128;
      const patch =
        Math.sin(3 * a + Math.sin(2 * b)) * 0.42 +
        Math.cos(4 * b + a) * 0.28 +
        Math.sin(9 * a + 6 * b) * 0.24;
      const v = (random() - 0.5) * 66 + patch * 24,
        i = (x + n * y) * 4;
      pixels[i] = 62 + v;
      pixels[i + 1] = 122 + v;
      pixels[i + 2] = 83 + v * 0.52;
      pixels[i + 3] = 255;
    }
  const map = new T.DataTexture(pixels, n, n);
  map.colorSpace = T.SRGBColorSpace;
  map.generateMipmaps = true;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(21, 21);
  map.needsUpdate = true;
  return new T.MeshStandardMaterial({ map, roughness: 0.98 });
}
export const brass = () =>
  new T.MeshStandardMaterial({
    color: 0xf1b35e,
    metalness: 0.79,
    roughness: 0.28,
  });
