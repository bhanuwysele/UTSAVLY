import { expect, test } from "vitest";
import manifest from "../package.json";
import config from "../tsconfig.json";
test("tool versions are pinned and strict type checking is enabled", () => {
  expect(config.compilerOptions.strict).toBe(true);
  for (const version of Object.values(manifest.devDependencies))
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
});
