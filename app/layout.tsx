import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Букет — 3D-конструктор",
    template: "%s — Букет",
  },
  description:
    "Мобильный 3D-конструктор букетов с предсказуемыми композициями.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
