import { V } from "./shapes";
// Search the same collision circles used by the controller, then skip visible intermediate cells.
export function route(world, start, end) {
  const half = Math.ceil(world.limit * 2),
    size = half * 2 + 1;
  const key = (x, z) => x + half + (z + half) * size;
  const point = (i) =>
    V(((i % size) - half) / 2, 0, (Math.floor(i / size) - half) / 2);
  const valid = (x, z) =>
    x * x + z * z < world.limit * world.limit &&
    !world.restricted?.(x, z) &&
    !world.blocks.some(
      (b) => (b.p.x - x) ** 2 + (b.p.z - z) ** 2 < (b.r + 0.45) ** 2,
    );
  const cells = (world.paths ??= new Uint8Array(size * size).map((_, i) => {
    let v = point(i);
    return valid(v.x, v.z) ? 1 : 0;
  }));
  const initial = key(Math.round(start.x * 2), Math.round(start.z * 2)),
    queue = [initial],
    parent = new Int32Array(cells.length).fill(-1);
  let best = initial,
    distance = Infinity;
  parent[initial] = initial;
  for (let q = 0; q < queue.length; q++) {
    const k = queue[q],
      v = point(k),
      d = (v.x - end.x) ** 2 + (v.z - end.z) ** 2;
    if (d < distance) {
      best = k;
      distance = d;
    }
    if (d < 0.11) break;
    for (let offset of [
      1,
      -1,
      size,
      -size,
      1 + size,
      1 - size,
      -1 + size,
      -1 - size,
    ]) {
      let j = k + offset;
      if (!cells[j] || parent[j] !== -1) continue;
      parent[j] = k;
      queue.push(j);
    }
  }
  const path = [];
  while (best !== initial) {
    path.push(point(best));
    best = parent[best];
  }
  const result = [];
  let a = start;
  for (let j = path.length - 1; j >= 0;) {
    let k = 0;
    while (k < j) {
      const b = path[k],
        length = a.distanceTo(b);
      let ok = true;
      for (let t = 0.24; t < length; t += 0.24) {
        let x = a.x + ((b.x - a.x) * t) / length,
          z = a.z + ((b.z - a.z) * t) / length;
        if (!valid(x, z)) {
          ok = false;
          break;
        }
      }
      if (ok) break;
      k++;
    }
    a = path[k];
    result.push(a);
    j = k - 1;
  }
  return result;
}
