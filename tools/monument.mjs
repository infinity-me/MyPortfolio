// Run npm run export:monument to write a full-scale, Y-up model for editing in Blender.
import { createServer } from "vite";
import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
const server = await createServer({
  configFile: false,
  server: { host: "127.0.0.1", port: 5293 },
});
await server.listen();
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage();
  const url = server.resolvedUrls.local[0];
  await page.route(url, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<!doctype html><meta charset="utf-8">',
    }),
  );
  await page.goto(url);
  const result = await page.evaluate(async () => {
    const { monument } = await import("/monument.js");
    const { GLTFExporter } =
      await import("/node_modules/three/examples/jsm/exporters/GLTFExporter.js");
    const object = monument({ add() {} });
    const sprites = [];
    object.traverse((o) => {
      if (o.isSprite) sprites.push(o);
    });
    sprites.forEach((o) => o.removeFromParent());
    object.updateMatrixWorld(true);
    const bytes = await new GLTFExporter().parseAsync(object, {
      binary: true,
      onlyVisible: true,
    });
    const { GLTFLoader } =
      await import("/node_modules/three/examples/jsm/loaders/GLTFLoader.js");
    const parsed = await new GLTFLoader().parseAsync(bytes, "");
    let count = 0;
    parsed.scene.traverse((o) => {
      if (o.isMesh) count++;
    });
    if (count < 12) throw Error("Incomplete statue export");
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.readAsDataURL(new Blob([bytes]));
    });
  });
  await mkdir("models", { recursive: true });
  const buffer = Buffer.from(result, "base64");
  if (buffer.toString("ascii", 0, 4) !== "glTF") throw Error("Invalid GLB");
  await writeFile("models/aman.glb", buffer);
  console.log(
    "Exported models/aman.glb and verified GLTFLoader round trip",
    buffer.byteLength,
  );
} finally {
  await browser?.close();
  await server.close();
}
