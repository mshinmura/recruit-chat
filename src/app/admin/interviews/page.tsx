"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/admin-api";

type Interview = {
  id: string;
  email: string;
  name: string;
  phone: string;
  remarks: string | null;
  status: string;
  createdAt: string;
};

export default function AdminInterviewsPage() {
  const [interviews, setInterviews] = useState<Interview[]>([]);

  useEffect(() => {
    adminApi.interviews().then(({ data }) => data && setInterviews(data));
  }, []);

  async function updateStatus(id: string, status: string) {
    await adminApi.updateInterviewStatus(id, status);
    adminApi.interviews().then(({ data }) => data && setInterviews(data));
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-fuji-primary mb-6">面談予約一覧</h1>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">メール</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">氏名</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">電話</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">ステータス</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">日時</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {interviews.map((i) => (
              <tr key={i.id}>
                <td className="px-4 py-2 text-sm">{i.email}</td>
                <td className="px-4 py-2 text-sm">{i.name}</td>
                <td className="px-4 py-2 text-sm">{i.phone}</td>
                <td className="px-4 py-2 text-sm">{i.status}</td>
                <td className="px-4 py-2 text-sm text-gray-600">{new Date(i.createdAt).toLocaleString("ja")}</td>
                <td className="px-4 py-2">
                  {i.status === "pending" && (
                    <>
                      <button
                        onClick={() => updateStatus(i.id, "confirmed")}
                        className="text-green-600 text-sm hover:underline mr-2"
                      >
                        確認
                      </button>
                      <button
                        onClick={() => updateStatus(i.id, "cancelled")}
                        className="text-red-600 text-sm hover:underline"
                      >
                        キャンセル
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
