import { NextRequest } from "next/server";
import { verifySession, getSessionTokenFromHeader } from "@/lib/session";
import { apiSuccess, apiError } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { chatStream } from "@/lib/claude";

export async function POST(request: NextRequest) {
  const token = getSessionTokenFromHeader(request.headers);
  const session = await verifySession(token);
  if (!session) return apiError("UNAUTHORIZED", "セッションが無効です", 401);

  const body = await request.json();
  const content = String(body?.content ?? "").trim();
  if (!content) return apiError("INVALID_INPUT", "メッセージを入力してください", 400);

  await prisma.message.create({
    data: { sessionId: session.id, role: "user", content },
  });

  const history = await prisma.message.findMany({
    where: { sessionId: session.id },
    orderBy: { timestamp: "asc" },
    take: 30,
  });
  const messages = history.map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

  const stream = new ReadableStream({
    async start(controller) {
      let fullText = "";
      try {
        for await (const chunk of chatStream(messages)) {
          fullText += chunk;
          controller.enqueue(new TextEncoder().encode(chunk));
        }
        await prisma.message.create({
          data: { sessionId: session.id, role: "assistant", content: fullText },
        });
      } catch (e) {
        console.error("chat stream error", e);
        controller.enqueue(new TextEncoder().encode("申し訳ありません。しばらくしてからお試しください。"));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Transfer-Encoding": "chunked" },
  });
}
