import { defineConfig } from "vite";

// Keep engine code cacheable across portfolio and animation edits. Leave the
// planet and project imports dynamic, so visiting the desk never requests them.
export default defineConfig({
  build: {
    rollupOptions: {
      input: ["index.html", "professional/index.html"],
      output: {
        manualChunks(id) {
          if (id.endsWith("/three/build/three.core.js")) return "three-core";
          if (id.endsWith("/three/build/three.module.js")) return "three-webgl";
          if (id.endsWith("/motion.json") || id.endsWith("/face.json"))
            return "character";
        },
      },
    },
  },
});
