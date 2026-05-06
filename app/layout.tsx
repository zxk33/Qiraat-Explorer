import type { Metadata } from "next";
import {
  Amiri,
  Inter,
  Noto_Naskh_Arabic,
  Playfair_Display,
} from "next/font/google";
import "./globals.css";
import { AppShell } from "@/app/components/app-shell";
import { kfgqpcUthmani } from "@/app/fonts";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
});

const notoNaskhArabic = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
});

const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-amiri",
});

export const metadata: Metadata = {
  title: "Qurʼān Reader",
  description:
    "A calm Qurʼān reader with translation, tafsīr excerpts, reflection, and audio.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var k='qiraat-theme',s=localStorage.getItem(k),t=s==='light'||s==='classic'?'light':'dark';document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();",
          }}
        />
      </head>
      <body
        className={`${inter.variable} ${playfair.variable} ${notoNaskhArabic.variable} ${amiri.variable} ${kfgqpcUthmani.variable} antialiased`}
      >
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
