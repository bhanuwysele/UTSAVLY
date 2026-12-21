import { apiServer } from "./tests/rehearse";
const url = "http://127.0.0.1:4177";
export default {
  workers: 1,
  testDir: "./e2e",
  use: { baseURL: url },
  webServer: [
    apiServer,
    {
      command:
        "npm --workspace=apps/web run dev -- --host 127.0.0.1 --port 4177 --strictPort",
      url,
    },
  ],
};
