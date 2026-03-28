import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NairaInvoice – Free Invoice Generator for Nigerian Businesses",
  description:
    "Create professional invoices in seconds. Free, no login required. Built for Nigerian SMEs.",
  keywords: "invoice, Nigeria, Naira, SME, receipt, free invoice generator",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
