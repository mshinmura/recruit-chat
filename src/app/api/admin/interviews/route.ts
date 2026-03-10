import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { apiSuccess } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  const interviews = await prisma.interviewRequest.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { nickname: true } } },
  });
  return apiSuccess(
    interviews.map((i) => ({
      id: i.id,
      userId: i.userId,
      sessionId: i.sessionId,
      nickname: i.user.nickname,
      email: i.email,
      name: i.name,
      phone: i.phone,
      remarks: i.remarks,
      status: i.status,
      createdAt: i.createdAt.toISOString(),
    }))
  );
}
