"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { adminApi } from "@/lib/admin-api";

type Message = { id: string; role: string; content: string; timestamp: string };

export default function AdminChatDetailPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;
  const [session, setSession] = useState<{
    user: { nickname: string; email: string | null };
    messages: Message[];
    diagnosisResult: { resultData: unknown } | null;
  } | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    adminApi.chat(sessionId).then(({ data }) => data && setSession(data));
  }, [sessionId]);

  if (!session) return <p>読み込み中…</p>;

  return (
    <div>
      <Link href="/admin/chats" className="text-fuji-accent text-sm hover:underline mb-4 inline-block">
        ← 一覧に戻る
      </Link>
      <h1 className="text-2xl font-bold text-fuji-primary mb-2">チャット詳細</h1>
      <p className="text-gray-600 text-sm mb-6">ユーザー: {session.user.nickname} {session.user.email && `(${session.user.email})`}</p>
      {session.diagnosisResult && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h2 className="font-semibold text-fuji-primary mb-2">診断結果</h2>
          <pre className="text-xs overflow-auto max-h-40">
            {JSON.stringify(session.diagnosisResult.resultData, null, 2)}
          </pre>
        </div>
      )}
      <div className="space-y-2">
        {session.messages.map((m) => (
          <div
            key={m.id}
            className={`p-3 rounded ${m.role === "user" ? "bg-blue-50 ml-4" : "bg-gray-50 mr-4"}`}
          >
            <span className="text-xs text-gray-500">{m.role} · {new Date(m.timestamp).toLocaleString("ja")}</span>
            <p className="text-sm mt-1 whitespace-pre-wrap">{m.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
