import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api-response";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      chatSessions: { orderBy: { startedAt: "desc" }, take: 10 },
      interviewRequests: true,
    },
  });
  if (!user) return apiError("NOT_FOUND", "ユーザーが見つかりません", 404);
  return apiSuccess({
    ...user,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
    chatSessions: user.chatSessions.map((s) => ({
      id: s.id,
      startedAt: s.startedAt.toISOString(),
      diagnosisPhase: s.diagnosisPhase,
    })),
    interviewRequests: user.interviewRequests.map((r) => ({
      id: r.id,
      status: r.status,
      createdAt: r.createdAt.toISOString(),
    })),
  });
}
