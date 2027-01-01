import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter, Sora } from "next/font/google";
import "./globals.css";
import "lenis/dist/lenis.css";
import AppLayout from "@/layouts/AppLayout";
import { themeScript } from "@/lib/themeScript";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

const ogImage = new URL("/images/portfolio-og.png", siteUrl).toString();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: "San Station | A Developer's Digital Universe",
  description:
    "Welcome aboard San Station — explore my projects, technical skills, professional experience, and journey as a Full Stack Developer.",

  openGraph: {
    title: "San Station | A Developer's Digital Universe",
    description:
      "Your gateway to my projects, skills, experience, and professional journey.",
    url: siteUrl,
    siteName: "San Station",
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: "San Station — A Space-Themed Developer Portfolio",
      },
    ],
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "San Station | A Developer's Digital Universe",
    description:
      "Explore my projects, skills, experience, and developer journey.",
    images: [ogImage],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${sora.variable} ${inter.variable} ${plexMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col overflow-y-scroll">
        <AppLayout>
          {children}
        </AppLayout>
      </body>
    </html>
  );
}
