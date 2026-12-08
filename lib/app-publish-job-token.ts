import { SignJWT, jwtVerify } from "jose";
import { validId } from "./apps-types.ts";

function jobSecret() {
  if ((process.env.ADMIN_SESSION_SECRET?.length || 0) < 32) throw new Error("Admin setup is incomplete");
  return new TextEncoder().encode(process.env.ADMIN_SESSION_SECRET);
}

export async function signPublishJob(id: string) {
  return new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject(id).setAudience("apk-publish-worker").setIssuer("studio-publisher").setIssuedAt().setExpirationTime("10m").sign(jobSecret());
}

export async function authorizePublishJob(token: string | undefined, id: string) {
  if (!token || !validId(id)) return false;
  try {
    const { payload } = await jwtVerify(token, jobSecret(), { algorithms: ["HS256"], audience: "apk-publish-worker", issuer: "studio-publisher" });
    return payload.sub === id;
  } catch { return false; }
}
