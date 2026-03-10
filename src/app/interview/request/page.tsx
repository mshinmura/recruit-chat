"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, getSessionToken } from "@/lib/api-client";

export default function InterviewRequestPage() {
  const router = useRouter();
  const [sessionOk, setSessionOk] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!getSessionToken()) {
      router.replace("/");
      return;
    }
    api.session.verify().then(({ data, error }) => {
      if (error || !data) router.replace("/");
      else setSessionOk(true);
    });
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !name.trim() || !phone.trim()) {
      setError("メール・氏名・電話番号は必須です");
      return;
    }
    setLoading(true);
    const { error: err } = await api.interview.request({
      email: email.trim(),
      name: name.trim(),
      phone: phone.trim(),
      remarks: remarks.trim() || undefined,
    });
    setLoading(false);
    if (err) {
      setError(err.message || "送信に失敗しました");
      return;
    }
    setDone(true);
    router.push("/interview/complete");
  }

  if (!sessionOk) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-fuji-light">
        <p className="text-fuji-primary">読み込み中…</p>
      </main>
    );
  }

  if (done) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-fuji-light">
        <p className="text-fuji-primary">送信しました。完了ページへ移動します。</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-fuji-light py-8 px-4">
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold text-fuji-primary mb-2">面談予約</h1>
        <p className="text-fuji-secondary text-sm mb-6">
          ご連絡先を入力してください。担当者からご連絡します。
        </p>
        <form onSubmit={handleSubmit} className="space-y-4 bg-white rounded-xl p-6 shadow-sm">
          <div>
            <label className="block text-sm font-medium text-fuji-primary mb-1">メールアドレス *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-fuji-primary/20 focus:border-fuji-accent focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-fuji-primary mb-1">氏名 *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-fuji-primary/20 focus:border-fuji-accent focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-fuji-primary mb-1">電話番号 *</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-fuji-primary/20 focus:border-fuji-accent focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-fuji-primary mb-1">ご要望・備考</label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 rounded-lg border border-fuji-primary/20 focus:border-fuji-accent focus:outline-none"
            />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-fuji-accent text-white font-medium hover:bg-orange-600 disabled:opacity-50"
          >
            {loading ? "送信中…" : "予約を申し込む"}
          </button>
        </form>
        <p className="mt-4 text-center">
          <Link href="/chat" className="text-fuji-accent underline text-sm">チャットに戻る</Link>
        </p>
      </div>
    </main>
  );
}
