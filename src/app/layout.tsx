import type { Metadata } from "next";
import "./globals.css";
import { SynoraAIAssistant } from "@/components/synora-ai-assistant";

export const metadata: Metadata = {
  title: "SYNORA Academy | Apprendre, évoluer, réussir",
  description: "Une plateforme de formation en ligne portée par SYNORA Tech.",
  icons: { icon: "/synora-tech-logo.webp" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}<SynoraAIAssistant /></body></html>;
}
