import { NextResponse } from "next/server";

export function success<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ success: true, data: jsonSafe(data) }, init);
}

export function failure(code: string, message: string, status = 400) {
  return NextResponse.json({ success: false, error: { code, message } }, { status });
}

export function jsonSafe<T>(value: T): T {
  return JSON.parse(JSON.stringify(value, (_key, item) => typeof item === "bigint" ? item.toString() : item)) as T;
}

export function parsePositiveBigInt(value: unknown) {
  const result = parseBigIntValue(value);
  return result !== null && result >= BigInt(0) ? result : null;
}

export function parseSignedBigInt(value: unknown) {
  if (typeof value !== "string" && typeof value !== "number" && typeof value !== "bigint") return null;
  const text = String(value);
  if (!/^-?\d{1,15}$/.test(text)) return null;
  try {
    return BigInt(text);
  } catch {
    return null;
  }
}

function parseBigIntValue(value: unknown) {
  if (typeof value !== "string" && typeof value !== "number" && typeof value !== "bigint") return null;
  const text = String(value);
  if (!/^\d{1,15}$/.test(text)) return null;
  try {
    return BigInt(text);
  } catch {
    return null;
  }
}

export function routeError(error: unknown) {
  console.error(error);
  return failure("INTERNAL_ERROR", "Terjadi kesalahan pada server.", 500);
}
