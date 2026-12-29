import type { Metadata } from "next";
import "./globals.css";
import "lenis/dist/lenis.css";
import AppLayout from "@/layouts/AppLayout";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "San Station | Portfolio",
  description: "Software Engineer | Full Stack Developer",

  openGraph: {
    title: "San Station | Portfolio",
    description: "Explore my projects, skills and experience.",
    url: "/",
    siteName: "San Station",
    images: [
      {
        url: "/images/portfolio-og.png",
        width: 1200,
        height: 630,
        alt: "San Station Portfolio Preview",
      },
    ],
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "San Station | Portfolio",
    description: "Explore my projects, skills and experience.",
    images: ["/images/portfolio-og.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`h-full antialiased`}
    >
      <body className="min-h-full flex flex-col overflow-y-scroll">
        <AppLayout>
          {children}
        </AppLayout>
      </body>
    </html>
  );
}
