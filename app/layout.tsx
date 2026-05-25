import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Memory Support Agent",
  description: "A stateful AI customer support agent built with Next.js and Mem0.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
