import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isDev = process.argv.includes("--dev");
const script = isDev ? "dev" : "start";
const isWindows = process.platform === "win32";

const services = [
  { name: "gateway", dir: path.join(__dirname, "gateway"), isGateway: true },
  { name: "auth", dir: path.join(__dirname, "services", "auth"), defaultPort: "8001" },
  { name: "resume", dir: path.join(__dirname, "services", "resume"), defaultPort: "8002" },
  { name: "interview", dir: path.join(__dirname, "services", "interview"), defaultPort: "8003" },
  { name: "roadmap", dir: path.join(__dirname, "services", "roadmap"), defaultPort: "8004" },
  { name: "billing", dir: path.join(__dirname, "services", "billing"), defaultPort: "8005" },
];

const children = services.map(({ name, dir, isGateway, defaultPort }) => {
  const cmd = isWindows ? "cmd.exe" : "npm";
  const args = isWindows ? ["/c", "npm", "run", script] : ["run", script];
  const env = { ...process.env };
  if (!isGateway && defaultPort) {
    env.PORT = defaultPort;
  }
  if (isGateway) {
    env.AUTH_SERVICE_URL = env.AUTH_SERVICE_URL || "http://127.0.0.1:8001";
    env.RESUME_SERVICE_URL = env.RESUME_SERVICE_URL || "http://127.0.0.1:8002";
    env.INTERVIEW_SERVICE_URL = env.INTERVIEW_SERVICE_URL || "http://127.0.0.1:8003";
    env.ROADMAP_SERVICE_URL = env.ROADMAP_SERVICE_URL || "http://127.0.0.1:8004";
    env.BILLING_SERVICE_URL = env.BILLING_SERVICE_URL || "http://127.0.0.1:8005";
  }
  const child = spawn(cmd, args, {
    cwd: dir,
    stdio: "inherit",
    env,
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
