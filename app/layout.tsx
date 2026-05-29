import type { Metadata, Viewport } from "next";
import "./globals.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "さんすうクエスト | TIMSS 小4 算数",
  description:
    "小学4年生むけ。TIMSSの算数の枠組みにそったオリジナル問題で、コインを集めてレベルアップ！ランキングにもチャレンジしよう。",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#4f46e5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
