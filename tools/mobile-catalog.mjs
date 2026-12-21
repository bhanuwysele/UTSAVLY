// Rebuild the Expo sample directory from public fields only. Node 24.
import { writeFileSync } from "node:fs";
import { INITIAL_VENDORS } from "../apps/web/src/data/vendors.ts";
import { SERVICE_CATEGORIES } from "../apps/web/src/data/categories.ts";
import { projectListing } from "../packages/shared/src/discovery.ts";
const listings = INITIAL_VENDORS.filter(
  (v) => v.verificationStatus === "approved",
).map(projectListing);
const categories = SERVICE_CATEGORIES.map(({ slug, name }) => ({ slug, name }));
const target = new URL("../apps/mobile/", import.meta.url);
writeFileSync(
  new URL("../api/app/catalog.json", target),
  JSON.stringify({ listings, categories }, null, 2) + "\n",
);

const paths = [
  ...new Set(listings.flatMap((v) => [v.coverImage, ...v.gallery])),
];
const imports = paths.map(
  (path, i) => "import cover" + i + ' from "../web/public' + path + '";',
);
const entries = paths.map((path, i) => '  "' + path + '": cover' + i + ",");
writeFileSync(
  new URL("images.ts", target),
  [
    ...imports,
    "",
    "export const images: Record<string, number> = {",
    ...entries,
    "};",
    "",
  ].join("\n"),
);
