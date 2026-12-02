import { execSync } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const targets = [
  path.join(__dirname, "gateway"),
  path.join(__dirname, "services", "auth"),
  path.join(__dirname, "services", "resume"),
  path.join(__dirname, "services", "interview"),
  path.join(__dirname, "services", "roadmap"),
  path.join(__dirname, "services", "billing"),
];

for (const dir of targets) {
  console.log(`Installing dependencies in ${path.relative(__dirname, dir)}...`);
  execSync("npm install --omit=dev --no-audit --no-fund", {
    cwd: dir,
    stdio: "inherit",
  });
}
