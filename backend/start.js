import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isDev = process.argv.includes("--dev");
const script = isDev ? "dev" : "start";
const isWindows = process.platform === "win32";

const services = [
  { name: "gateway", dir: path.join(__dirname, "gateway") },
  { name: "auth", dir: path.join(__dirname, "services", "auth") },
  { name: "resume", dir: path.join(__dirname, "services", "resume") },
  { name: "interview", dir: path.join(__dirname, "services", "interview") },
  { name: "roadmap", dir: path.join(__dirname, "services", "roadmap") },
  { name: "billing", dir: path.join(__dirname, "services", "billing") },
];

const children = services.map(({ name, dir }) => {
  const cmd = isWindows ? "cmd.exe" : "npm";
  const args = isWindows ? ["/c", "npm", "run", script] : ["run", script];
  const child = spawn(cmd, args, {
    cwd: dir,
    stdio: "inherit",
  });

  child.on("exit", (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });

  return child;
});

const shutdown = () => {
  for (const child of children) {
    if (!child.killed) {
      child.kill();
    }
  }
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
