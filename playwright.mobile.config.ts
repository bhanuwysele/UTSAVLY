import { apiServer } from "./tests/rehearse";
import { defineConfig } from "@playwright/test";
const url = "http://127.0.0.1:4181";
export default defineConfig({
  testDir: "./tests",
  testMatch: "mobile.pw.ts",
  workers: 1,
  use: {
    baseURL: url,
    viewport: { width: 320, height: 740 },
    reducedMotion: "reduce",
  },
  webServer: [
    apiServer,
    {
      command:
        "npm --workspace=apps/web run dev -- --host 127.0.0.1 --port 4177 --strictPort",
      url: "http://127.0.0.1:4177",
    },
    {
      command:
        "python -m http.server 4181 --bind 127.0.0.1 --directory .cache/ds-expo",
      url,
    },
  ],
});
