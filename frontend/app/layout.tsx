import "./globals.css";

export const metadata = {
  title: "五行診断",
  description: "MBTI4軸と陰陽五行を組み合わせた公開向け診断サービス"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
