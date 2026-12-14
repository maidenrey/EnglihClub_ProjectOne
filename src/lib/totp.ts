import { generateSecret, generateURI, verify } from "otplib";
import QRCode from "qrcode";

export function newTotpSecret() {
  return generateSecret();
}

export function totpUri(secret: string, email: string) {
  return generateURI({ issuer: "English Club Treasury", label: email, secret, digits: 6, period: 30 });
}

export async function totpQrDataUrl(secret: string, email: string) {
  return QRCode.toDataURL(totpUri(secret, email), { width: 256, margin: 2 });
}

export async function verifyTotp(secret: string, token: string) {
  const result = await verify({ secret, token, digits: 6, period: 30, epochTolerance: 30 });
  return result.valid;
}
