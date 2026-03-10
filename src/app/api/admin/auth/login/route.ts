import { NextRequest } from "next/server";
import { verifyAdminPassword, createAdminToken } from "@/lib/admin-auth";
import { apiSuccess, apiError } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const email = String(body?.email ?? "").trim();
  const password = String(body?.password ?? "");
  if (!email || !password) {
    return apiError("INVALID_INPUT", "メールとパスワードを入力してください", 400);
  }
  const valid = await verifyAdminPassword(email, password);
  if (!valid) return apiError("UNAUTHORIZED", "メールまたはパスワードが正しくありません", 401);
  const token = await createAdminToken(email);
  return apiSuccess({ token });
}
