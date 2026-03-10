import { NextRequest } from "next/server";
import { verifyAdminToken, getAdminTokenFromHeader } from "./admin-auth";
import { apiError } from "./api-response";

export async function requireAdmin(request: NextRequest): Promise<
  | { ok: true; adminId: string; email: string }
  | { ok: false; response: Response }
> {
  const token = getAdminTokenFromHeader(request.headers);
  const payload = token ? await verifyAdminToken(token) : null;
  if (!payload) {
    return { ok: false, response: apiError("UNAUTHORIZED", "管理者の認証が必要です", 401) };
  }
  return { ok: true, adminId: payload.adminId, email: payload.email };
}
