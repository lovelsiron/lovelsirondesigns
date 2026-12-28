import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import GrainBackground from "@/components/GrainBackground";
import { ThemeProvider } from "@/components/providers";

const evermore = localFont({
  src: [
    {
      path: "../fonts/Evermore.ttf",
      weight: "100 900",
      style: "normal",
    },
    {
      path: "../fonts/Evermore Italic.ttf",
      weight: "100 900",
      style: "italic",
    },
  ],
  variable: "--font-evermore",
  display: "swap",
});

// Proxima Nova fallback (commercial font; loads Proxima Nova first when installed/hosted)
const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-proxima-fallback",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "lovel | developer & designer",
  description:
    "Portfolio of Lovel — Web Development & Design, Graphics, and Creative Direction.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${evermore.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased bg-background text-foreground h-dvh w-full overflow-hidden selection:bg-accent selection:text-white transition-colors duration-300">
        <ThemeProvider>
          <GrainBackground />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
