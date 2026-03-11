import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Geiger Canvas",
  description: "Collaborative Excalidraw boards for Geiger Studio Suite",
};

export default function RootLayout({ children }) {
  return (
    // 'dark' class forced — Geiger Canvas is always dark, matching suite palette
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#161616] text-[#e7e7e7]`}
      >
        {children}
      </body>
    </html>
  );
}
