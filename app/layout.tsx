import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BiasLens - Does AI Treat You Differently?",
  description: "Explore how AI models respond to identical scenarios with different names, genders, or other attributes. Educational tool for understanding AI behavior.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
