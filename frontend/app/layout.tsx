import "./globals.css";

export const metadata = {
  title: "Gogyou Diagnose",
  description: "A public personality diagnose service"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}