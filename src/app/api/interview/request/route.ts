import { NextRequest } from "next/server";
import { verifySession, getSessionTokenFromHeader } from "@/lib/session";
import { apiSuccess, apiError } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const token = getSessionTokenFromHeader(request.headers);
  const session = await verifySession(token);
  if (!session) return apiError("UNAUTHORIZED", "セッションが無効です", 401);

  const body = await request.json();
  const email = String(body?.email ?? "").trim();
  const name = String(body?.name ?? "").trim();
  const phone = String(body?.phone ?? "").trim();
  const remarks = String(body?.remarks ?? "").trim() || null;

  if (!email || !name || !phone) {
    return apiError("INVALID_INPUT", "メール・氏名・電話番号は必須です", 400);
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return apiError("INVALID_EMAIL", "有効なメールアドレスを入力してください", 400);
  }

  const existing = await prisma.interviewRequest.findUnique({
    where: { sessionId: session.id },
  });
  if (existing) {
    return apiError("ALREADY_SUBMITTED", "このセッションでは既に面談予約済みです", 400);
  }

  await prisma.user.update({
    where: { id: session.userId },
    data: { email, name, phone },
  });
  const interview = await prisma.interviewRequest.create({
    data: {
      userId: session.userId,
      sessionId: session.id,
      email,
      name,
      phone,
      remarks,
    },
  });

  return apiSuccess({
    id: interview.id,
    status: interview.status,
    createdAt: interview.createdAt.toISOString(),
  });
}
