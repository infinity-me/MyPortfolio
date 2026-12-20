import fs from "node:fs";
import * as lib from "simple-icons";
const names = [
  "Nextdotjs",
  "Typescript",
  "Postgresql",
  "Prisma",
  "Kotlin",
  "Jetpackcompose",
  "Sqlite",
  "Supabase",
  "React",
  "Expo",
  "Threedotjs",
  "Electron",
  "Redis",
  "Nodedotjs",
  "Android",
  "Socketdotio",
  "Python",
  "Fastapi",
  "Scikitlearn",
  "Googlegemini",
];
fs.writeFileSync(
  "icons.json",
  JSON.stringify(
    Object.fromEntries(names.map((name) => [name, lib["si" + name].path])),
  ),
);
