"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/admin-api";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<{
    users: number;
    sessions: number;
    diagnoses: number;
    interviews: number;
    interviewStatus: Record<string, number>;
  } | null>(null);

  useEffect(() => {
    adminApi.stats().then(({ data }) => data && setStats(data));
  }, []);

  if (!stats) return <p>読み込み中…</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-fuji-primary mb-6">ダッシュボード</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">ユーザー数</p>
          <p className="text-2xl font-bold text-fuji-primary">{stats.users}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">セッション数</p>
          <p className="text-2xl font-bold text-fuji-primary">{stats.sessions}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">診断完了数</p>
          <p className="text-2xl font-bold text-fuji-primary">{stats.diagnoses}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">面談予約数</p>
          <p className="text-2xl font-bold text-fuji-primary">{stats.interviews}</p>
        </div>
      </div>
      {Object.keys(stats.interviewStatus || {}).length > 0 && (
        <div className="mt-6 bg-white rounded-lg shadow p-4">
          <h2 className="font-semibold text-fuji-primary mb-2">面談ステータス内訳</h2>
          <ul className="space-y-1 text-sm">
            {Object.entries(stats.interviewStatus).map(([status, count]) => (
              <li key={status}>
                {status}: {count}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
