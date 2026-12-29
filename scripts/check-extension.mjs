#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const manifestPath = path.join(root, "extension", "manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
if (manifest.manifest_version !== 3) {
  throw new Error("Expected manifest_version 3");
}
if (Array.isArray(manifest.permissions) && manifest.permissions.length > 0) {
  throw new Error(`Expected zero sensitive browser permissions, got: ${manifest.permissions.join(", ")}`);
}

for (const rel of ["extension/content.js", "extension/popup.js", "userscript/allaiprice.user.js"]) {
  execFileSync(process.execPath, ["--check", path.join(root, rel)], { stdio: "inherit" });
}

console.log(`PASS: MV3 extension v${manifest.version} (0 permissions) & userscript syntax verified.`);
