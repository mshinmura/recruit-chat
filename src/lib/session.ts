import { prisma } from "./prisma";
import { v4 as uuidv4 } from "uuid";

const SESSION_VALID_DAYS = 30;

export async function createSession(nickname: string) {
  const sessionToken = uuidv4();
  const user = await prisma.user.create({
    data: { nickname },
  });
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + SESSION_VALID_DAYS);
  await prisma.chatSession.create({
    data: {
      sessionToken,
      userId: user.id,
      lastActivityAt: new Date(),
    },
  });
  return { sessionToken, userId: user.id };
}

export async function verifySession(sessionToken: string | null) {
  if (!sessionToken) return null;
  const session = await prisma.chatSession.findUnique({
    where: { sessionToken },
    include: { user: true },
  });
  if (!session) return null;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - SESSION_VALID_DAYS);
  if (session.lastActivityAt < cutoff) return null;
  await prisma.chatSession.update({
    where: { id: session.id },
    data: { lastActivityAt: new Date() },
  });
  return session;
}

export function getSessionTokenFromHeader(headers: Headers): string | null {
  return headers.get("x-session-token") || headers.get("X-Session-Token") || null;
}
