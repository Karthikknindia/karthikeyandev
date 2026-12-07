import { randomBytes, scryptSync } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const envPath = new URL("../.env.local", import.meta.url);
const existing = existsSync(envPath) ? readFileSync(envPath, "utf8") : "";
if (/^ADMIN_PASSWORD_HASH=.+$/m.test(existing) || /^ADMIN_SESSION_SECRET=.+$/m.test(existing)) {
  console.error("Admin credentials already exist in .env.local. They were not overwritten.");
  process.exit(1);
}
const password = randomBytes(18).toString("base64url");
const salt = randomBytes(16).toString("hex");
const hash = `scrypt:${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
const secret = randomBytes(48).toString("base64url");
const additions = `ADMIN_PASSWORD_HASH=${hash}\nADMIN_SESSION_SECRET=${secret}\n`;
writeFileSync(envPath, `${existing.trimEnd()}\n${additions}`, { mode: 0o600 });
const folder = new URL("../.data/", import.meta.url);
mkdirSync(folder, { recursive: true });
writeFileSync(new URL("admin-access.txt", folder), `Studio admin\n\nLocal dashboard: http://127.0.0.1:3100/admin\nProduction dashboard: https://karthikeyandev.work/admin\n\nPassword: ${password}\n\nNetlify setup:\nAdd the following two environment variables with Functions scope, then redeploy:\n\n${additions}\nKeep this file private. It is excluded from Git.\n`, { mode: 0o600 });
console.info("Admin credentials created. Open .data/admin-access.txt for your password and Netlify environment variables. No credentials were committed.");
