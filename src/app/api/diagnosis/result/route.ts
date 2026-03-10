import { NextRequest } from "next/server";
import { verifySession, getSessionTokenFromHeader } from "@/lib/session";
import { apiSuccess, apiError } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const token = getSessionTokenFromHeader(request.headers);
  const session = await verifySession(token);
  if (!session) return apiError("UNAUTHORIZED", "セッションが無効です", 401);

  const result = await prisma.diagnosisResult.findUnique({
    where: { sessionId: session.id },
  });
  if (!result) return apiError("NOT_FOUND", "診断結果がありません", 404);

  const data = result.resultData as { recommendations?: { job: string; match: number; reason: string }[] };
  return apiSuccess({
    recommendations: data.recommendations ?? [],
    createdAt: result.createdAt.toISOString(),
  });
}
