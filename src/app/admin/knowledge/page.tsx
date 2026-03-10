"use client";

import { useEffect, useState } from "react";

export default function AdminKnowledgePage() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    setMessage("ナレッジベース管理は P2（将来対応）のため、MVP では表示のみです。DB の KnowledgeBase テーブルは用意済みです。");
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-fuji-primary mb-6">ナレッジベース管理</h1>
      <div className="bg-white rounded-lg shadow p-6 text-gray-600">
        {message}
      </div>
    </div>
  );
}
