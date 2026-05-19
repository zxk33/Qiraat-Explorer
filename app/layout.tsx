import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { AppShell } from "@/app/components/app-shell";
import { kfgqpcUthmani } from "@/app/fonts";

export const metadata: Metadata = {
  title: "Ayah Lantern",
  description:
    "A calm Qurʼān study space for mushaf reading, translation, listening, tafsīr, practice, and reflection.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${kfgqpcUthmani.variable} antialiased`}>
        <AppShell>{children}</AppShell>
        <Script id="theme-init" strategy="beforeInteractive">
          {`(function(){try{var k='qiraat-theme',s=localStorage.getItem(k),t=s==='light'||s==='classic'?'light':'dark';document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`}
        </Script>
      </body>
    </html>
  );
}
