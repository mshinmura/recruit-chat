import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api-response";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const body = await request.json();
  const status = String(body?.status ?? "").trim();
  if (!["pending", "confirmed", "cancelled"].includes(status)) {
    return apiError("INVALID_INPUT", "status は pending / confirmed / cancelled のいずれかです", 400);
  }
  const interview = await prisma.interviewRequest.update({
    where: { id },
    data: { status },
  });
  return apiSuccess({
    id: interview.id,
    status: interview.status,
    updatedAt: interview.createdAt.toISOString(),
  });
}
