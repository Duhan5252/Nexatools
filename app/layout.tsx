import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NexaTools — Free Online Tools",
  description: "Fast, simple and privacy-conscious online tools for everyday tasks.",
  metadataBase: new URL("https://example.com"),
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
