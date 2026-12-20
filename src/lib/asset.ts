import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

const PUBLIC = path.resolve("public");
const versions = new Map<string, string>();

// "/static/css/base.css" → "/static/css/base.css?v=<hash of the file>"; a missing file stops the build.
export function asset(url: string): string {
  let version = versions.get(url);
  if (!version) {
    version = createHash("sha256").update(readFileSync(path.join(PUBLIC, url))).digest("hex").slice(0, 8);
    if (import.meta.env.PROD) versions.set(url, version);
  }
  return `${url}?v=${version}`;
}
