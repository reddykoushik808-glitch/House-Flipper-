import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PlanMyHome",
  description: "Design your dream home in minutes."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
