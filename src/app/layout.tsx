import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "文字サイコロ",
  description: "文字サイコロを振って役を作るゲーム",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
