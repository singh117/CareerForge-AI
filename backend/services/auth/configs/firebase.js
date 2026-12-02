import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { initializeApp, cert } from "firebase-admin/app";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (raw && raw.trim()) {
    const jsonStr = raw.trim().startsWith("{")
      ? raw.trim()
      : Buffer.from(raw.trim(), "base64").toString("utf8");
    return JSON.parse(jsonStr);
  }

  const localPath = path.resolve(__dirname, "../serviceAccountKey.json");
  if (fs.existsSync(localPath)) {
    return JSON.parse(fs.readFileSync(localPath, "utf8"));
  }

  throw new Error(
    "Firebase credentials missing: set FIREBASE_SERVICE_ACCOUNT_JSON or provide serviceAccountKey.json"
  );
}

export const app = initializeApp({
  credential: cert(loadServiceAccount()),
});
