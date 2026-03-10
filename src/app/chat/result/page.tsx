"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, getSessionToken } from "@/lib/api-client";

type Rec = { job: string; match: number; reason: string };

export default function ResultPage() {
  const router = useRouter();
  const [sessionOk, setSessionOk] = useState(false);
  const [data, setData] = useState<{ recommendations: Rec[]; createdAt: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getSessionToken()) {
      router.replace("/");
      return;
    }
    (async () => {
      const verify = await api.session.verify();
      if (verify.error || !verify.data) {
        router.replace("/");
        return;
      }
      setSessionOk(true);
      const res = await api.diagnosis.result();
      if (res.data) setData(res.data);
      setLoading(false);
    })();
  }, [router]);

  if (!sessionOk || loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-fuji-light">
        <p className="text-fuji-primary">読み込み中…</p>
      </main>
    );
  }

  if (!data?.recommendations?.length) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-fuji-light px-4">
        <p className="text-fuji-primary mb-4">診断結果がありません。</p>
        <Link href="/chat" className="text-fuji-accent underline">チャットに戻る</Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-fuji-light py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-fuji-primary mb-2">診断結果</h1>
        <p className="text-fuji-secondary text-sm mb-8">あなたに合いそうな職種です。</p>

        <div className="space-y-6">
          {data.recommendations.map((r, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-fuji-primary/10 p-6 shadow-sm"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg font-semibold text-fuji-primary">
                  {i + 1}位: {r.job}
                </span>
                <span className="text-fuji-accent font-bold">{r.match}%</span>
              </div>
              <p className="text-fuji-secondary text-sm">{r.reason}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/chat"
            className="inline-center px-6 py-3 rounded-lg bg-fuji-primary text-white font-medium hover:bg-fuji-secondary text-center"
          >
            チャットで質問を続ける
          </Link>
          <Link
            href="/interview/request"
            className="inline-center px-6 py-3 rounded-lg bg-fuji-accent text-white font-medium hover:bg-orange-600 text-center"
          >
            面談を予約する
          </Link>
        </div>
      </div>
    </main>
  );
}
