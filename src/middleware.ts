import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const ISSUER = "english-club-treasury";
const AUDIENCE = "english-club-app";
const encoder = new TextEncoder();

async function verifyToken(token: string | undefined, expectedKind: "admin" | "member") {
  if (!token) return false;
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) return false;
  try {
    const { payload } = await jwtVerify(token, encoder.encode(secret), {
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    return payload.kind === expectedKind && typeof payload.sub === "string";
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
    const adminToken = request.cookies.get("ec_admin_session")?.value;
    const validAdmin = await verifyToken(adminToken, "admin");
    if (!validAdmin) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/rekap")) {
    const memberToken = request.cookies.get("ec_member_session")?.value;
    const adminToken = request.cookies.get("ec_admin_session")?.value;
    const [validMember, validAdmin] = await Promise.all([
      verifyToken(memberToken, "member"),
      verifyToken(adminToken, "admin"),
    ]);
    if (!validMember && !validAdmin) {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/rekap/:path*", "/admin/:path*"],
};
