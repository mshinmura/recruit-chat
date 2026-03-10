import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { apiSuccess } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return apiSuccess(
    users.map((u) => ({
      id: u.id,
      nickname: u.nickname,
      email: u.email,
      name: u.name,
      createdAt: u.createdAt.toISOString(),
    }))
  );
}
