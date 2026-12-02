import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { initializeApp, cert } from "firebase-admin/app";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (raw && raw.trim()) {
    const trimmed = raw.trim();
    const jsonStr = trimmed.startsWith("{")
      ? trimmed
      : Buffer.from(trimmed, "base64").toString("utf8");

    let parsed;
    try {
      parsed = JSON.parse(jsonStr);
    } catch {
      throw new Error(
        "[auth] FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON (or base64-encoded JSON)."
      );
    }

    if (typeof parsed.private_key === "string") {
      parsed.private_key = parsed.private_key.replace(/\\n/g, "\n");
    }

    if (!parsed.project_id || !parsed.client_email || !parsed.private_key) {
      throw new Error(
        "[auth] FIREBASE_SERVICE_ACCOUNT_JSON is missing project_id, client_email, or private_key."
      );
    }

    return parsed;
  }

  const localPath = path.resolve(__dirname, "../serviceAccountKey.json");
  if (fs.existsSync(localPath)) {
    return JSON.parse(fs.readFileSync(localPath, "utf8"));
  }

  throw new Error(
    "[auth] Missing required environment variable: FIREBASE_SERVICE_ACCOUNT_JSON (and no local serviceAccountKey.json found)."
  );
}

export const app = initializeApp({
  credential: cert(loadServiceAccount()),
});
