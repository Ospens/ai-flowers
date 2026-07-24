import type { Metadata } from "next";
import { BouquetApp } from "./bouquet-builder/BouquetApp";

export const metadata: Metadata = {
  title: {
    absolute: "Букет — 3D-конструктор",
  },
  description:
    "Соберите букет, рассмотрите его со всех сторон и подготовьте состав для флориста.",
};

export default function Home() {
  return <BouquetApp />;
}
