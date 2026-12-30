import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const display = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-display",
});

const title = "Kshitiz Raj, AI and full-stack engineer";
const description =
  "Kshitiz Raj builds AI agents and the full stack they run on: multi-agent systems, retrieval, machine learning models, React interfaces and event-driven services.";

export const metadata: Metadata = {
  metadataBase: new URL("https://kshitizraj.com"),
  title,
  description,
  alternates: { canonical: "/" },
  authors: [{ name: "Kshitiz Raj", url: "https://kshitizraj.com" }],
  openGraph: {
    title,
    description,
    url: "/",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "A stack of six coloured slabs beside the words: I build AI agents, and the full stack they run on." }],
  },
  twitter: { card: "summary_large_image", site: "@_kshitiz_raj", title, description, images: ["/og.png"] },
  icons: { icon: ["/favicon.ico", "/favicon-32x32.png", "/favicon-16x16.png"], apple: "/apple-touch-icon.png" },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={display.variable}>
      <body>{children}</body>
    </html>
  );
}
