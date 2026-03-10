import { NextRequest } from "next/server";
import { verifySession, getSessionTokenFromHeader } from "@/lib/session";
import { apiSuccess, apiError } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const token = getSessionTokenFromHeader(request.headers);
  const session = await verifySession(token);
  if (!session) return apiError("UNAUTHORIZED", "セッションが無効です", 401);

  const messages = await prisma.message.findMany({
    where: { sessionId: session.id },
    orderBy: { timestamp: "asc" },
  });
  return apiSuccess(
    messages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      timestamp: m.timestamp.toISOString(),
    }))
  );
}
