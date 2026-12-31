import { mkdir, rm, cp } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "dist");

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(path.join(root, "public"), out, { recursive: true });
await cp(path.join(root, "package.json"), path.join(out, "package.json"));

console.log("Built static assets in dist/");
