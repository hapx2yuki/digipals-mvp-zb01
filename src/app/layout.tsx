import type { Metadata } from "next";
import { Geist, Geist_Mono, Shippori_Antique } from "next/font/google";

import { AppShell } from "@/components/app/app-shell";
import { Providers } from "@/components/app/providers";
import { APP_NAME } from "@/lib/ui/digipals-data";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const shipporiAntique = Shippori_Antique({
  variable: "--font-shippori",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: APP_NAME,
    template: `%s | ${APP_NAME}`,
  },
  description:
    "会食の計画、店候補の比較、予約共有、会食メモをまとめて管理する Digipals Japan のダッシュボード。",
  applicationName: APP_NAME,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${shipporiAntique.variable} antialiased`}
      >
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
