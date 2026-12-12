import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE = "notebook_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 14;

function sessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return null;
  return secret;
}

function sign(payload: string, secret: string) {
  const mac = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${mac}`;
}

export function verifySession(token: string | undefined) {
  const secret = sessionSecret();
  if (!secret || !token) return false;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return false;
  const payload = token.slice(0, dot);
  const mac = token.slice(dot + 1);
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  const left = Buffer.from(mac);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !crypto.timingSafeEqual(left, right)) return false;
  const [role, exp] = payload.split(":");
  if (role !== "author") return false;
  return Number(exp) > Date.now();
}

export function passwordsMatch(input: string, expected: string) {
  const left = crypto.createHash("sha256").update(input).digest();
  const right = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(left, right);
}

export function createSessionToken() {
  const secret = sessionSecret();
  if (!secret) return null;
  const exp = Date.now() + SESSION_MAX_AGE * 1000;
  return sign(`author:${exp}`, secret);
}

export async function isAuthor() {
  if (process.env.GITHUB_PAGES === "1") return false;
  const secret = sessionSecret();
  if (!secret) return false;
  const jar = await cookies();
  return verifySession(jar.get(COOKIE)?.value);
}

export async function setAuthorCookie() {
  const token = createSessionToken();
  if (!token) return false;
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return true;
}

export async function clearAuthorCookie() {
  const jar = await cookies();
  jar.set(COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
