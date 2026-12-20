import { defineConfig } from "vite";

export default defineConfig({
  base: "/aikido-the-living-dojo/",
  build: {
    // Phaser se distribuye ya empaquetado. Su caché sobrevive a los cambios del juego.
    rollupOptions: { output: { manualChunks: { phaser: ["phaser"] } } },
  },
});
