import { SignJWT, jwtVerify } from "jose";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";

const JWT_SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || process.env.ADMIN_JWT_SECRET || "admin-secret-change-in-production"
);
const JWT_ISSUER = "fuji-bussan-admin";
const JWT_EXP = "24h";

export async function verifyAdminPassword(email: string, password: string): Promise<boolean> {
  const admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin) return false;
  return bcrypt.compare(password, admin.passwordHash);
}

export async function createAdminToken(email: string): Promise<string> {
  const admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin) throw new Error("Admin not found");
  return new SignJWT({ sub: admin.id, email: admin.email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(JWT_ISSUER)
    .setExpirationTime(JWT_EXP)
    .sign(JWT_SECRET);
}

export async function verifyAdminToken(token: string): Promise<{ adminId: string; email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, { issuer: JWT_ISSUER });
    const sub = payload.sub as string;
    const email = payload.email as string;
    if (!sub || !email) return null;
    return { adminId: sub, email };
  } catch {
    return null;
  }
}

export function getAdminTokenFromHeader(headers: Headers): string | null {
  const auth = headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  return auth.slice(7);
}
