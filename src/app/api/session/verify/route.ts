import { NextRequest } from "next/server";
import { verifySession, getSessionTokenFromHeader } from "@/lib/session";
import { apiSuccess, apiError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  const token = getSessionTokenFromHeader(request.headers);
  const session = await verifySession(token);
  if (!session) {
    return apiError("UNAUTHORIZED", "セッションが無効です", 401);
  }
  return apiSuccess({
    userId: session.userId,
    nickname: session.user.nickname,
    sessionId: session.id,
  });
}
