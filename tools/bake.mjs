import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import * as T from "three";
import fs from "node:fs";
let clips = {};
let names = [
  "pelvis",
  "spine_03",
  "neck_01",
  "Head",
  "head_leaf",
  ...["l", "r"].flatMap((s) =>
    [
      "thigh",
      "calf",
      "foot",
      "ball",
      "upperarm",
      "lowerarm",
      "hand",
      "middle_02",
    ].map((b) => b + "_" + s),
  ),
];
for (let f of fs.readdirSync("GLB")) {
  let b = fs.readFileSync("GLB/" + f);
  let {
    scene,
    animations: [a],
  } = await new GLTFLoader().parseAsync(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.length),
    "",
  );
  let mixer = new T.AnimationMixer(scene);
  mixer.clipAction(a).play();
  let frames = [];
  for (let i = 0; i < Math.round(a.duration * 30); i++) {
    mixer.setTime(i / 30);
    frames.push(
      names.flatMap((n) =>
        scene
          .getObjectByName(n)
          .getWorldPosition(new T.Vector3())
          .toArray()
          .map((v) => Math.round(v * 1000)),
      ),
    );
  }
  console.log(
    f,
    frames.length,
    frames[0].slice(0, 6),
    frames.at(-1).slice(0, 6),
  );
  if (f.startsWith("Walk"))
    console.log(
      Object.fromEntries(
        names.map((n, i) => [n, frames[0].slice(i * 3, i * 3 + 3)]),
      ),
    );
  clips[f.split("_").slice(0, 2).join("_")] = frames;
}
fs.writeFileSync("motion.json", JSON.stringify(clips));
