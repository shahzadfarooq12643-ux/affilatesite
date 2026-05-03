import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: process.env.NEXT_PUBLIC_SITE_NAME ?? "Curated Picks",
    template: `%s · ${process.env.NEXT_PUBLIC_SITE_NAME ?? "Curated Picks"}`,
  },
  description: "Affiliate product catalog powered by Next.js and Supabase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-screen flex-col font-sans">{children}</body>
    </html>
  );
}
