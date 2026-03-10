import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { apiSuccess } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  const sessions = await prisma.chatSession.findMany({
    orderBy: { lastActivityAt: "desc" },
    take: 100,
    include: {
      user: { select: { id: true, nickname: true } },
      _count: { select: { messages: true } },
    },
  });
  return apiSuccess(
    sessions.map((s) => ({
      id: s.id,
      sessionToken: s.sessionToken,
      userId: s.userId,
      user: s.user,
      messageCount: s._count.messages,
      startedAt: s.startedAt.toISOString(),
      lastActivityAt: s.lastActivityAt.toISOString(),
      diagnosisPhase: s.diagnosisPhase,
    }))
  );
}
