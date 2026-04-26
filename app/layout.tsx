import type { Metadata } from "next";
import { Inter, Playfair_Display, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { OnboardingProvider } from "@/context/OnboardingContext";
import { AuthProvider } from "@/context/AuthContext";
import { ModalProvider } from "@/context/ModalContext";
import { TodoDrawerProvider } from "@/context/TodoDrawerContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Zien — Daily clarity, one call away.",
  description:
    "Zien transforms 5-minute daily voice calls into written reflections. Speak your thoughts; we help you see your days — chronicled, clear, and actionable.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} ${jetbrainsMono.variable}`}
    >
      <body style={{ backgroundColor: "#111111", color: "#e8d8d5" }}>
        <AuthProvider>
          <ModalProvider>
            <TodoDrawerProvider>
              <OnboardingProvider>
                {children}
              </OnboardingProvider>
            </TodoDrawerProvider>
          </ModalProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
