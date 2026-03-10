"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getAdminToken, clearAdminToken } from "@/lib/admin-api";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const isLogin = pathname === "/admin/login";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || isLogin) return;
    if (!getAdminToken()) router.replace("/admin/login");
  }, [mounted, isLogin, router]);

  if (!mounted) return null;
  if (isLogin) return <>{children}</>;

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-fuji-primary text-white px-4 py-3 flex items-center justify-between">
        <div className="flex gap-4">
          <Link href="/admin/dashboard" className="hover:underline">ダッシュボード</Link>
          <Link href="/admin/users" className="hover:underline">ユーザー</Link>
          <Link href="/admin/chats" className="hover:underline">チャット</Link>
          <Link href="/admin/interviews" className="hover:underline">面談予約</Link>
          <Link href="/admin/knowledge" className="hover:underline">ナレッジ</Link>
        </div>
        <button
          onClick={() => {
            clearAdminToken();
            router.replace("/admin/login");
          }}
          className="text-sm opacity-90 hover:underline"
        >
          ログアウト
        </button>
      </nav>
      <main className="p-6">{children}</main>
    </div>
  );
}
