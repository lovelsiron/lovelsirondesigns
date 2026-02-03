import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import GrainBackground from "@/components/GrainBackground";

import { ThemeProvider } from "@/components/providers";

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
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body
        className={`${inter.className} antialiased bg-background text-foreground min-h-screen selection:bg-accent selection:text-white transition-colors duration-300`}
      >
        <ThemeProvider>
          <GrainBackground />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
