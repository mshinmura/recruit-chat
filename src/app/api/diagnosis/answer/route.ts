import { NextRequest } from "next/server";
import { verifySession, getSessionTokenFromHeader } from "@/lib/session";
import { apiSuccess, apiError } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { getDiagnosisResult } from "@/lib/claude";
import { DIAGNOSIS_QUESTIONS, TOTAL_DIAGNOSIS_STEPS } from "@/lib/diagnosis-questions";

export async function POST(request: NextRequest) {
  const token = getSessionTokenFromHeader(request.headers);
  const session = await verifySession(token);
  if (!session) return apiError("UNAUTHORIZED", "セッションが無効です", 401);

  const body = await request.json();
  const answer = String(body?.answer ?? "").trim();
  if (!answer) return apiError("INVALID_INPUT", "回答を入力してください", 400);

  if (session.diagnosisPhase !== "in_progress") {
    return apiError("INVALID_STATE", "診断が開始されていません", 400);
  }

  const currentStep = session.diagnosisStep;
  const nextStep = currentStep + 1;

  await prisma.message.createMany({
    data: [
      { sessionId: session.id, role: "user", content: `[診断Q${currentStep + 1}] ${answer}` },
      {
        sessionId: session.id,
        role: "assistant",
        content: DIAGNOSIS_QUESTIONS[currentStep] + "\n回答: " + answer,
      },
    ],
  });

  if (nextStep >= TOTAL_DIAGNOSIS_STEPS) {
    const diagnosisUserMessages = await prisma.message.findMany({
      where: { sessionId: session.id, role: "user", content: { startsWith: "[診断Q" } },
      orderBy: { timestamp: "asc" },
    });
    const answers = diagnosisUserMessages.map((m) =>
      m.content.replace(/^\[診断Q\d+\]\s*/, "").trim()
    );
    const result = await getDiagnosisResult(answers);

    await prisma.diagnosisResult.create({
      data: {
        sessionId: session.id,
        resultData: { recommendations: result.recommendations, answers },
      },
    });
    await prisma.chatSession.update({
      where: { id: session.id },
      data: { diagnosisPhase: "completed", diagnosisStep: TOTAL_DIAGNOSIS_STEPS },
    });

    return apiSuccess({
      completed: true,
      step: TOTAL_DIAGNOSIS_STEPS,
      totalSteps: TOTAL_DIAGNOSIS_STEPS,
      result: result.recommendations,
    });
  }

  await prisma.chatSession.update({
    where: { id: session.id },
    data: { diagnosisStep: nextStep },
  });

  return apiSuccess({
    completed: false,
    step: nextStep,
    totalSteps: TOTAL_DIAGNOSIS_STEPS,
    question: DIAGNOSIS_QUESTIONS[nextStep],
  });
}
