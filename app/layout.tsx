import "@fontsource-variable/noto-sans-kr";
import "./style.css";
export const metadata = {
  title: "GutLog · 나의 장 건강 일지",
  description: "식사, 증상과 생활 습관을 한곳에서 기록하세요.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
