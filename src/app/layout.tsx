import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import PopLayer from "@/components/PopLayer";
import SeasonFx from "@/components/SeasonFx";

const font = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "600", "700"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "hi english! – Học tiếng Anh mỗi ngày",
  description: "Học từ vựng, ngữ pháp, luyện nghe, nói, đọc, viết và luyện đề chứng chỉ",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={font.variable}>
      <body className="min-h-screen font-sans">
        <Nav />
        <main className="mx-auto max-w-6xl px-4 py-6 md:py-8">{children}</main>
        <footer className="py-8 text-center text-xs text-denim">© {new Date().getFullYear()} hi english! · học mỗi ngày một chút 💙<SeasonFx /></footer>
        <PopLayer />
      </body>
    </html>
  );
}
