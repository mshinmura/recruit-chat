"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminApi } from "@/lib/admin-api";

type Chat = {
  id: string;
  userId: string;
  user: { nickname: string };
  messageCount: number;
  startedAt: string;
  diagnosisPhase: string;
};

export default function AdminChatsPage() {
  const [chats, setChats] = useState<Chat[]>([]);

  useEffect(() => {
    adminApi.chats().then(({ data }) => data && setChats(data));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-fuji-primary mb-6">チャット履歴一覧</h1>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">セッション</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">ユーザー</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">メッセージ数</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">診断</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">開始日時</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {chats.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-2 text-sm text-gray-900">{c.id.slice(0, 8)}…</td>
                <td className="px-4 py-2 text-sm">{c.user.nickname}</td>
                <td className="px-4 py-2 text-sm">{c.messageCount}</td>
                <td className="px-4 py-2 text-sm">{c.diagnosisPhase}</td>
                <td className="px-4 py-2 text-sm text-gray-600">{new Date(c.startedAt).toLocaleString("ja")}</td>
                <td className="px-4 py-2">
                  <Link href={`/admin/chats/${c.id}`} className="text-fuji-accent text-sm hover:underline">
                    詳細
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
