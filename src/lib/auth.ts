import { hash, verify } from "@node-rs/argon2";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import type { Role } from "@prisma/client";

const ADMIN_COOKIE = "ec_admin_session";
const PRE_AUTH_COOKIE = "ec_pre_auth";
const MEMBER_COOKIE = "ec_member_session";
const ISSUER = "english-club-treasury";
const AUDIENCE = "english-club-app";
const encoder = new TextEncoder();

function jwtKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32 || secret.startsWith("REPLACE_")) {
    throw new Error("JWT_SECRET harus diset dengan nilai acak minimal 32 karakter.");
  }
  return encoder.encode(secret);
}

export async function hashPassword(password: string) {
  return hash(password, { algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1 });
}

export async function verifyPassword(passwordHash: string, password: string) {
  try {
    return await verify(passwordHash, password);
  } catch {
    return false;
  }
}

export type AdminSession = {
  sub: string;
  role: Role;
  kind: "admin";
};

export async function createAdminSession(userId: string, role: Role, issuedAt = Math.floor(Date.now() / 1000), lastActivity = Math.floor(Date.now() / 1000)) {
  return new SignJWT({ role, kind: "admin", lastActivity })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt(issuedAt)
    .setExpirationTime(issuedAt + 12 * 60 * 60)
    .sign(jwtKey());
}

export async function createPreAuthSession(userId: string) {
  return new SignJWT({ kind: "pre-auth" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(jwtKey());
}

export async function createMemberSession(memberId: string) {
  return new SignJWT({ kind: "member" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(memberId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(jwtKey());
}

async function verifyCookie(name: string) {
  const jar = await cookies();
  const token = jar.get(name)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, jwtKey(), { issuer: ISSUER, audience: AUDIENCE });
    return payload;
  } catch {
    return null;
  }
}

export async function getAdminSession(requiredRole?: Role) {
  const payload = await verifyCookie(ADMIN_COOKIE);
  if (payload?.kind !== "admin" || typeof payload.sub !== "string") return null;
  if (payload.role !== "TREASURER" && payload.role !== "BPU") return null;
  if (requiredRole && payload.role !== requiredRole) return null;
  if (typeof payload.iat !== "number" || typeof payload.exp !== "number" || typeof payload.lastActivity !== "number") return null;
  const now = Math.floor(Date.now() / 1000);
  if (now - payload.lastActivity > 30 * 60) return null;
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, role: true, isActive: true },
  });
  if (!user?.isActive || user.role !== payload.role) return null;
  if (now - payload.lastActivity >= 60) {
    const refreshed = await createAdminSession(user.id, user.role, payload.iat, now);
    try { await setCookie(ADMIN_COOKIE, refreshed, Math.max(1, payload.exp - now)); } catch { /* Server Components cannot mutate cookies; API requests refresh them. */ }
  }
  return { sub: user.id, role: user.role, kind: "admin" } satisfies AdminSession;
}

export async function getPreAuthUserId() {
  const payload = await verifyCookie(PRE_AUTH_COOKIE);
  if (payload?.kind !== "pre-auth" || typeof payload.sub !== "string") return null;
  const user = await prisma.user.findUnique({ where: { id: payload.sub }, select: { role: true, isActive: true } });
  return user?.role === "TREASURER" && user.isActive ? payload.sub : null;
}

export async function getMemberSessionId() {
  const payload = await verifyCookie(MEMBER_COOKIE);
  if (payload?.kind !== "member" || typeof payload.sub !== "string") return null;
  const member = await prisma.member.findUnique({ where: { id: payload.sub }, select: { status: true } });
  return member?.status === "ACTIVE" ? payload.sub : null;
}

export async function setCookie(name: string, value: string, maxAge: number) {
  const jar = await cookies();
  jar.set(name, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export async function clearCookie(name: string) {
  const jar = await cookies();
  jar.set(name, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}

export async function clearAuthCookies() {
  await Promise.all([clearCookie(ADMIN_COOKIE), clearCookie(PRE_AUTH_COOKIE), clearCookie(MEMBER_COOKIE)]);
}

function getTotpKey() {
  const keyText = process.env.TOTP_ENCRYPTION_KEY;
  if (!keyText || keyText.startsWith("REPLACE_")) throw new Error("TOTP_ENCRYPTION_KEY belum dikonfigurasi.");
  const key = Buffer.from(keyText, "base64");
  if (key.length !== 32) throw new Error("TOTP_ENCRYPTION_KEY harus berupa base64 dari 32 byte.");
  return key;
}

export function encryptTotpSecret(secret: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getTotpKey(), iv);
  const encrypted = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1.${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

export function decryptTotpSecret(value: string) {
  const [version, ivText, tagText, dataText] = value.split(".");
  if (version !== "v1" || !ivText || !tagText || !dataText) throw new Error("Format secret TOTP tidak valid.");
  const decipher = createDecipheriv("aes-256-gcm", getTotpKey(), Buffer.from(ivText, "base64url"));
  decipher.setAuthTag(Buffer.from(tagText, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(dataText, "base64url")), decipher.final()]).toString("utf8");
}
