import { hash, verify } from "@node-rs/argon2";
import { createCipheriv, createDecipheriv, randomBytes, timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { Role } from "@prisma/client";

const ADMIN_COOKIE = "ec_admin_session";
const PRE_AUTH_COOKIE = "ec_pre_auth";
const MEMBER_COOKIE = "ec_member_session";
const ISSUER = "english-club-treasury";
const AUDIENCE = "english-club-app";
const encoder = new TextEncoder();

export interface EnvAdminAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  totpSecret?: string;
}

export function getEnvAdminAccounts(): EnvAdminAccount[] {
  const accounts: EnvAdminAccount[] = [];

  const treasurerEmail = (
    process.env.TREASURER_EMAIL ??
    process.env.INITIAL_TREASURER_EMAIL ??
    ""
  )
    .trim()
    .toLowerCase();
  const treasurerPassword =
    process.env.TREASURER_PASSWORD ?? process.env.INITIAL_TREASURER_PASSWORD ?? "";
  const treasurerName = (
    process.env.TREASURER_NAME ??
    process.env.INITIAL_TREASURER_NAME ??
    "Bendahara"
  ).trim();
  const treasurerTotp = process.env.TREASURER_TOTP_SECRET?.trim() || undefined;

  if (treasurerEmail) {
    for (const email of treasurerEmail.split(",").map((e) => e.trim()).filter(Boolean)) {
      accounts.push({
        id: email,
        name: treasurerName,
        email,
        password: treasurerPassword,
        role: "TREASURER",
        totpSecret: treasurerTotp,
      });
    }
  }

  const bpuEmail = (
    process.env.BPU_EMAIL ??
    process.env.INITIAL_BPU_EMAIL ??
    ""
  )
    .trim()
    .toLowerCase();
  const bpuPassword =
    process.env.BPU_PASSWORD ?? process.env.INITIAL_BPU_PASSWORD ?? "";
  const bpuName = (
    process.env.BPU_NAME ??
    process.env.INITIAL_BPU_NAME ??
    "BPU"
  ).trim();

  if (bpuEmail) {
    for (const email of bpuEmail.split(",").map((e) => e.trim()).filter(Boolean)) {
      accounts.push({
        id: email,
        name: bpuName,
        email,
        password: bpuPassword,
        role: "BPU",
      });
    }
  }

  return accounts;
}

export function findEnvAdminByEmail(email: string): EnvAdminAccount | null {
  const normalized = email.trim().toLowerCase();
  return getEnvAdminAccounts().find((acc) => acc.email === normalized) ?? null;
}

export function findEnvAdminById(id: string): EnvAdminAccount | null {
  const normalized = id.trim().toLowerCase();
  return getEnvAdminAccounts().find((acc) => acc.id === normalized) ?? null;
}

export function resolveOfficerInfo(idOrEmail: string | null | undefined) {
  if (!idOrEmail) return null;
  const found = findEnvAdminById(idOrEmail);
  if (found) {
    return { id: found.id, name: found.name, email: found.email, role: found.role };
  }
  return { id: idOrEmail, name: idOrEmail, email: idOrEmail, role: "OFFICER" as const };
}

function jwtKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET harus diset dan minimal 32 karakter.");
  }
  return encoder.encode(secret);
}

export async function hashPassword(password: string) {
  return hash(password, { algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1 });
}

export async function verifyPassword(storedPassword: string, inputPassword: string) {
  if (!storedPassword || !inputPassword) return false;
  if (storedPassword.startsWith("$argon2")) {
    try {
      return await verify(storedPassword, inputPassword);
    } catch {
      return false;
    }
  }
  const a = Buffer.from(storedPassword, "utf8");
  const b = Buffer.from(inputPassword, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export type AdminSession = {
  sub: string;
  role: Role;
  kind: "admin";
};

export async function createAdminSession(userId: string, role: Role) {
  return new SignJWT({ role, kind: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime("12h")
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
  const account = findEnvAdminById(payload.sub);
  if (!account || account.role !== payload.role) return null;
  return { sub: account.id, role: account.role, kind: "admin" } satisfies AdminSession;
}

export async function getPreAuthUserId() {
  const payload = await verifyCookie(PRE_AUTH_COOKIE);
  if (payload?.kind !== "pre-auth" || typeof payload.sub !== "string") return null;
  const account = findEnvAdminById(payload.sub);
  return account?.role === "TREASURER" ? account.id : null;
}

export async function getMemberSessionId() {
  const payload = await verifyCookie(MEMBER_COOKIE);
  return payload?.kind === "member" && typeof payload.sub === "string" ? payload.sub : null;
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
  const jar = await cookies();
  for (const name of [ADMIN_COOKIE, PRE_AUTH_COOKIE, MEMBER_COOKIE]) {
    jar.set(name, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  }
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
  return `v1:${iv.toString("base64url")}:${cipher.getAuthTag().toString("base64url")}:${encrypted.toString("base64url")}`;
}

export function decryptTotpSecret(value: string) {
  const [version, ivText, tagText, dataText] = value.split(":");
  if (version !== "v1" || !ivText || !tagText || !dataText) throw new Error("Format secret TOTP tidak valid.");
  const decipher = createDecipheriv("aes-256-gcm", getTotpKey(), Buffer.from(ivText, "base64url"));
  decipher.setAuthTag(Buffer.from(tagText, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(dataText, "base64url")), decipher.final()]).toString("utf8");
}
