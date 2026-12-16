import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SYNORA Academy | Apprendre, évoluer, réussir",
  description: "Une plateforme de formation en ligne portée par SYNORA Tech.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
