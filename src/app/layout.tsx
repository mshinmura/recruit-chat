import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "フジ物産 適職診断チャット",
  description: "チャット形式で自分に合う職種を発見。フジ物産の採用支援アプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
