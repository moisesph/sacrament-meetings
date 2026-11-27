// sacrament-meetings/app/layout.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import { Noto_Sans } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AuthButton from "@/components/AuthButton";
import "./globals.css";

const notoSans = Noto_Sans({
  subsets: ["latin"],
  variable: "--font-noto-sans",
});

const siteName = "Sacrament Meeting Planner";
const siteDescription =
  "Plan and review sacrament meeting programs for the Comayagüela Ward, including hymns, prayers, speakers, and announcements.";

export const metadata: Metadata = {
  title: {
    default: siteName,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName,
    title: siteName,
    description: siteDescription,
    images: [
      {
        url: "/church.jpg",
        alt: "Church meetinghouse surrounded by trees",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description: siteDescription,
    images: ["/church.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${notoSans.variable} flex min-h-screen flex-col`}>
        <Header
          authControls={
            <Suspense fallback={<div className="h-9 w-40" aria-hidden="true" />}>
              <AuthButton />
            </Suspense>
          }
        />

        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}