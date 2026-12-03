import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GlowCheck | 화장품 성분 비교",
  description: "성분, 피부 유형, 가격을 기준으로 화장품을 찾고 두 제품의 성분을 비교하세요.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
