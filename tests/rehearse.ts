import { execFileSync } from "node:child_process";
import { expect, type Page } from "@playwright/test";

process.env.JOURNEY_RUN ??= crypto.randomUUID();
export const apiServer = {
  command:
    (process.platform === "win32"
      ? ".venv\\Scripts\\python.exe"
      : ".venv/bin/python") +
    " -m uvicorn journey_server:app --app-dir apps/api --host 127.0.0.1 --port 4812",
  url: "http://127.0.0.1:4812/health",
  env: {
    JOURNEY_RUN: process.env.JOURNEY_RUN,
    PYTHONPATH: "tests",
    APP_ENV: "development",
    CORS_ORIGINS: "http://127.0.0.1:4177,http://127.0.0.1:4181",
  },
};

export async function rehearse(page: Page) {
  await page.route("**/api/v1/rehearsal/*", async (route) => {
    const url = new URL(route.request().url());
    const response = await route.fetch({
      url: "http://127.0.0.1:4812" + url.pathname,
    });
    if (
      route.request().postData()?.includes("Reserve without payment") &&
      response.ok()
    )
      return route.abort("connectionreset");
    await route.fulfill({ response });
  });
  for (const name of [
    "Start booking rehearsal",
    "Studio",
    "Submit Studio for review",
    "Reviewer",
    "Set Studio to Approved",
    "Customer A",
    "Customer A · Start planning",
    "Customer A · Request Studio",
    "Studio",
    "Customer A · Quote ₹12000",
    "Customer A",
    "Customer A · Hold Studio v1 slot 1",
    "Customer A · Reserve without payment",
    "Refresh status",
  ]) {
    await page.getByRole("button", { name, exact: true }).click();
  }
  await expect(
    page.getByText("Studio · Reserved · slot 1", { exact: true }),
  ).toBeVisible();
}

export function provisionActors() {
  return JSON.parse(
    execFileSync(
      process.platform === "win32"
        ? ".venv/Scripts/python.exe"
        : ".venv/bin/python",
      ["tests/journey_server.py"],
      { env: { ...process.env, PYTHONPATH: "apps/api" }, encoding: "utf8" },
    ),
  ) as string[];
}
