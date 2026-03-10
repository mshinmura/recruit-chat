import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api-response";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;
  const { sessionId } = await params;
  const session = await prisma.chatSession.findUnique({
    where: { id: sessionId },
    include: { user: true, messages: { orderBy: { timestamp: "asc" } }, diagnosisResult: true },
  });
  if (!session) return apiError("NOT_FOUND", "セッションが見つかりません", 404);
  return apiSuccess({
    ...session,
    startedAt: session.startedAt.toISOString(),
    lastActivityAt: session.lastActivityAt.toISOString(),
    messages: session.messages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      timestamp: m.timestamp.toISOString(),
    })),
    user: {
      id: session.user.id,
      nickname: session.user.nickname,
      email: session.user.email,
    },
    diagnosisResult: session.diagnosisResult
      ? {
          id: session.diagnosisResult.id,
          resultData: session.diagnosisResult.resultData,
          createdAt: session.diagnosisResult.createdAt.toISOString(),
        }
      : null,
  });
}
