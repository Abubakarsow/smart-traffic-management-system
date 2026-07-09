import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import AppProviders from "@/providers/AppProviders";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Nexora STMS | Smart Traffic Management",
  description: "Enterprise Smart Traffic Management System by Nexora Technologies",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light">
      <body className={`${inter.className} flex h-screen overflow-hidden`}>
        <AppProviders>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
