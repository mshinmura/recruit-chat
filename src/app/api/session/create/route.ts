import { NextRequest } from "next/server";
import { createSession } from "@/lib/session";
import { apiSuccess, apiError } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const nickname = String(body?.nickname ?? "").trim();
    if (!nickname || nickname.length > 50) {
      return apiError("INVALID_NICKNAME", "ニックネームを1〜50文字で入力してください", 400);
    }
    const { sessionToken, userId } = await createSession(nickname);
    return apiSuccess({ sessionToken, userId });
  } catch (e) {
    console.error("session create error", e);
    return apiError("SERVER_ERROR", "セッションの作成に失敗しました", 500);
  }
}
