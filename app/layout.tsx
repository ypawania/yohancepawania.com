import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const dmSans = localFont({
  src: "./fonts/dm-sans-latin.woff2",
  variable: "--font-dm-sans",
  weight: "400 700",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://yohancepawania.com"),
  title: "Yohance Pawania",
  description:
    "Yohance Pawania is a computer science student at the University of Waterloo interested in inference, embedded systems and code that runs close to the hardware.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Yohance Pawania",
    description:
      "Computer science at Waterloo. Interested in inference, embedded systems and code that runs close to the hardware.",
    url: "https://yohancepawania.com",
    siteName: "Yohance Pawania",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Yohance Pawania",
    description:
      "Computer science at Waterloo. Interested in inference, embedded systems and code that runs close to the hardware.",
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={dmSans.variable}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
