import { Amiri, Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";
import localFont from "next/font/local";

export const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Quranic Arabic — stable web shaping (prefer over legacy mushaf fonts when artifacts appear). */
export const amiri = Amiri({
  weight: ["400", "700"],
  subsets: ["arabic", "latin"],
  variable: "--font-amiri",
  display: "swap",
});

/** KFGQPC Uthmanic Script (HAFS) — package ships `arabic.otf` (see package license). */
export const kfgqpcUthmani = localFont({
  src: "../node_modules/kfgqpc-uthmanic-script-hafs-regular/arabic.otf",
  variable: "--font-kfgqpc-uthmani",
  display: "swap",
  weight: "400",
});

export const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-reading",
  display: "swap",
});
