import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Coy — Discover",
  description: "Mobile-first swipe discovery tab for Coy",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}