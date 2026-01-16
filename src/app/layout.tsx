import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import GrainBackground from "@/components/GrainBackground";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lovel | Designer & Creative",
  description: "Portfolio of Lovel, specialized in Graphics, Web Design, Logos and Branding.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${inter.className} antialiased bg-dark text-white min-h-screen selection:bg-accent selection:text-white`}
      >
        <GrainBackground />
        {children}
      </body>
    </html>
  );
}
