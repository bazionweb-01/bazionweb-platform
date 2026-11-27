import type { Metadata } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";

const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bazion — Websites, Systems & Care",
  description:
    "Bazion builds and operates your website, store, or institution system — and keeps it secure, fast and online. One platform, one invoice, complete ownership.",
  keywords: ["Bazion", "web design Kenya", "M-Pesa checkout", "hosting", "care plans", "school portal", "church management"],
  openGraph: {
    title: "Bazion — Websites, Systems & Care",
    description: "One platform for websites, e-commerce, custom systems, hosting and care.",
    siteName: "Bazion",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${grotesk.variable} ${inter.variable} antialiased bg-background text-foreground`}>
        {children}
        <Toaster />
        <Sonner position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
