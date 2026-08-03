import { Geist, Geist_Mono } from "next/font/google";
import QueryProvider from "@/components/QueryProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL("https://ifeanyi-mdn-webdocs.netlify.app"),
  title: "Ifeanyi — MDN web docs Contributions",
  description: "A collection of open source contributions across Mozilla Firefox, MDN Web Docs, and other projects.",
  openGraph: {
    title: "Ifeanyi — MDN web docs Contributions",
    description: "A collection of open source contributions across Mozilla Firefox, MDN Web Docs, and other projects.",
    url: "https://ifeanyi-mdn-webdocs.netlify.app/",
    siteName: "Ifeanyi — MDN web docs Contributions",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Open Source Contributions",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ifeanyi — MDN web docs Contributions",
    description: "A collection of open source contributions across Mozilla Firefox, MDN Web Docs, and other projects.",
    images: ["/opengraph-image.png"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
