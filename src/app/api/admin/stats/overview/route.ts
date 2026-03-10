import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { apiSuccess } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  const [userCount, sessionCount, diagnosisCount, interviewCount] = await Promise.all([
    prisma.user.count(),
    prisma.chatSession.count(),
    prisma.diagnosisResult.count(),
    prisma.interviewRequest.count(),
  ]);
  const interviewsByStatus = await prisma.interviewRequest.groupBy({
    by: ["status"],
    _count: true,
  });
  const statusCounts = Object.fromEntries(
    interviewsByStatus.map((s) => [s.status, s._count])
  );

  return apiSuccess({
    users: userCount,
    sessions: sessionCount,
    diagnoses: diagnosisCount,
    interviews: interviewCount,
    interviewStatus: statusCounts,
  });
}
