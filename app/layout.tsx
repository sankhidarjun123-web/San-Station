import type { Metadata } from "next";
import "./globals.css";
import "lenis/dist/lenis.css";
import AppLayout from "@/layouts/AppLayout";

export const metadata: Metadata = {
  title: "San Station",
  description: "Portfolio: Arjun Sankhi",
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
