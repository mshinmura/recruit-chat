"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, setSessionToken } from "@/lib/api-client";

export default function HomePage() {
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleStart(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const name = nickname.trim();
    if (!name) {
      setError("ニックネームを入力してください");
      return;
    }
    if (name.length > 50) {
      setError("ニックネームは50文字以内で入力してください");
      return;
    }
    setLoading(true);
    const { data, error: err } = await api.session.create(name);
    setLoading(false);
    if (err) {
      setError(err.message || "開始できませんでした");
      return;
    }
    if (data?.sessionToken) {
      setSessionToken(data.sessionToken);
      router.push("/chat");
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-fuji-primary to-fuji-secondary px-4">
      <div className="w-full max-w-md text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          フジ物産
        </h1>
        <p className="text-fuji-light/90 text-lg mb-8">
          適職診断チャット
        </p>
        <p className="text-white/90 text-sm mb-6">
          チャット形式の15問に答えて、あなたに合う職種を診断します。
        </p>
        <form onSubmit={handleStart} className="space-y-4">
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="ニックネーム（例：たろう）"
            className="w-full px-4 py-3 rounded-lg border-2 border-white/30 bg-white/10 text-white placeholder-white/60 focus:border-fuji-accent focus:outline-none"
            maxLength={50}
            disabled={loading}
          />
          {error && (
            <p className="text-red-200 text-sm">{error}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-lg bg-fuji-accent text-white font-semibold hover:bg-orange-600 transition disabled:opacity-50"
          >
            {loading ? "開始しています…" : "診断を始める"}
          </button>
        </form>
        <p className="mt-6 text-white/70 text-xs">
          面談予約時以外はニックネームのみで利用できます。
        </p>
      </div>
    </main>
  );
}
