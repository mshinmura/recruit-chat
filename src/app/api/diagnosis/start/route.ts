import { NextRequest } from "next/server";
import { verifySession, getSessionTokenFromHeader } from "@/lib/session";
import { apiSuccess, apiError } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { DIAGNOSIS_QUESTIONS } from "@/lib/diagnosis-questions";

export async function POST(request: NextRequest) {
  const token = getSessionTokenFromHeader(request.headers);
  const session = await verifySession(token);
  if (!session) return apiError("UNAUTHORIZED", "セッションが無効です", 401);

  await prisma.chatSession.update({
    where: { id: session.id },
    data: { diagnosisPhase: "in_progress", diagnosisStep: 0 },
  });

  return apiSuccess({
    step: 0,
    totalSteps: DIAGNOSIS_QUESTIONS.length,
    question: DIAGNOSIS_QUESTIONS[0],
  });
}
