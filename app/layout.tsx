"use client";

import {
  DM_Sans,
  JetBrains_Mono,
  Orbitron,
  Space_Grotesk,
  Syne,
} from "next/font/google";
import { ThemeProvider } from "next-themes";
import { useTranslation } from "react-i18next";
import "./globals.css";
import "../i18n";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  preload: false,
  subsets: ["latin"],
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  preload: false,
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  preload: false,
  subsets: ["latin"],
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { t, i18n } = useTranslation();

  return (
    <html
      lang={i18n.language === "zh" ? "zh-CN" : "en"}
      suppressHydrationWarning
    >
      <head>
        <title>{t("metadata.title")}</title>
        <meta name="description" content={t("metadata.description")} />
      </head>
      <body
        className={`${spaceGrotesk.variable} ${syne.variable} ${jetbrainsMono.variable} ${dmSans.variable} ${orbitron.variable} bg-background text-foreground overflow-x-hidden antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange={false}
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
