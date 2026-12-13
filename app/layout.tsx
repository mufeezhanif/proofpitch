import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const display = Inter_Tight({ subsets: ["latin"], variable: "--font-display-face" });

export const metadata: Metadata = {
  title: "ProofPitch: find who needs you, pitch with proof",
  description: "An AI agent that reads public reviews and websites, finds the complaint you can fix, and writes a pitch where every claim links to its source.",
};
export const viewport: Viewport = { themeColor: "#fbf8f4" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
