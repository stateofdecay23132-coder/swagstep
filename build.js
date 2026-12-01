import { execSync } from "child_process";
import fs from "fs";
import path from "path";

const tmp = path.resolve(".tmp");
fs.mkdirSync(tmp, { recursive: true });

process.env.TEMP = tmp;
process.env.TMP = tmp;

console.log("-> Checking TypeScript types...");
execSync("npx tsc --noEmit", { stdio: "inherit", env: process.env });

console.log("-> Bundling production assets with Vite...");
execSync("npx vite build", { stdio: "inherit", env: process.env });
