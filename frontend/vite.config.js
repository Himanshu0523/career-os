import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";

function gracefulShutdownPlugin() {
  const cleanLocks = () => {
    const lockDirs = [
      path.resolve(import.meta.dirname, "node_modules/.vite"),
      path.join(os.tmpdir(), "vite-command-locks"),
    ];
    for (const dir of lockDirs) {
      if (fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    }
  };

  return {
    name: "graceful-shutdown",
    configureServer(server) {
      const shutdown = async () => {
        await server.close();
        cleanLocks();
        process.exit(0);
      };
      process.once("SIGINT", shutdown);
      process.once("SIGTERM", shutdown);
      process.once("SIGHUP", shutdown);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), gracefulShutdownPlugin()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.js",
  },
});
