"use client";

import Link from "next/link";

export default function InterviewCompletePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-fuji-light px-4">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold text-fuji-primary mb-4">面談予約を受け付けました</h1>
        <p className="text-fuji-secondary mb-8">
          ご記入いただいた連絡先に、担当者よりご連絡いたします。
        </p>
        <Link
          href="/chat"
          className="inline-block px-6 py-3 rounded-lg bg-fuji-primary text-white font-medium hover:bg-fuji-secondary"
        >
          チャットに戻る
        </Link>
      </div>
    </main>
  );
}
