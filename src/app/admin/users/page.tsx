"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/admin-api";

type User = { id: string; nickname: string; email: string | null; name: string | null; createdAt: string };

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    adminApi.users().then(({ data }) => data && setUsers(data));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-fuji-primary mb-6">ユーザー一覧</h1>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">ID</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">ニックネーム</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">メール</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">氏名</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">登録日</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-2 text-sm text-gray-900">{u.id.slice(0, 8)}…</td>
                <td className="px-4 py-2 text-sm">{u.nickname}</td>
                <td className="px-4 py-2 text-sm">{u.email ?? "—"}</td>
                <td className="px-4 py-2 text-sm">{u.name ?? "—"}</td>
                <td className="px-4 py-2 text-sm text-gray-600">{new Date(u.createdAt).toLocaleString("ja")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
