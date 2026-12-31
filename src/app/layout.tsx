import type { Metadata } from "next";
import {
  Anton,
  JetBrains_Mono,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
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

// Classic Daily Bugle masthead serif & condensed tabloid headline fonts
const playfairBugle = Playfair_Display({
  variable: "--font-bugle-masthead",
  subsets: ["latin"],
  weight: ["800", "900"],
});

const antonTabloid = Anton({
  variable: "--font-bugle-headline",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "Lovell | Developer & Designer",
  description:
    "Portfolio of Lovell — Web Development & Design, Graphics, and Creative Direction.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${evermore.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} ${playfairBugle.variable} ${antonTabloid.variable}`}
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
