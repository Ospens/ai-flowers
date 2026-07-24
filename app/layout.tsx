import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Букет — 3D-конструктор",
    template: "%s — Букет",
  },
  description:
    "Соберите свой букет, настройте растения и рассмотрите композицию со всех сторон в детализированном 3D.",
  openGraph: {
    type: "website",
    locale: "ru_RU",
    title: "Букет — 3D-конструктор",
    description:
      "Соберите свой букет и рассмотрите детализированную композицию со всех сторон.",
    images: [
      {
        url: "/og.png",
        width: 1731,
        height: 909,
        alt: "Букет из роз, гортензии, гипсофилы и эвкалипта",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Букет — 3D-конструктор",
    description:
      "Соберите свой букет и рассмотрите детализированную композицию со всех сторон.",
    images: ["/og.png"],
  },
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
