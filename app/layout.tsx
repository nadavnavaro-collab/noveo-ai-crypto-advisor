import type { Metadata } from "next";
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

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: "Noveo AI — Personal intelligence for crypto",
  description: "Personal intelligence. Smarter crypto decisions. Created by Nadav Navaro.",
  openGraph: {
    title: "Noveo AI — Personal intelligence for crypto",
    description: "Personal intelligence. Smarter crypto decisions. Created by Nadav Navaro.",
    images: ["/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Noveo AI — Personal intelligence for crypto",
    description: "Personal intelligence. Smarter crypto decisions. Created by Nadav Navaro.",
    images: ["/og.png"],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
