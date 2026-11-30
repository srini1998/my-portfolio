import type { Metadata } from "next";
import "./globals.css";
import "./nocturno.css";
import { PortfolioLanguage } from "@/components/PortfolioLanguage";
import { RingCursor } from "@/components/RingCursor";
export const metadata: Metadata = {
  title: "Krishna Sai Srinivas Venigalla — AI & Systems Engineering",
  description:
    "Software engineer building useful tools with AI, backend systems and data. Explore working demos, source code and engineering case studies.",
  openGraph: {
    title: "Krishna Sai Srinivas Venigalla — Software Engineer",
    description: "AI / ML · Backend · Reliability",
    url: "https://my-portfolio-three-omega-46.vercel.app",
    siteName: "Krishna Sai Srinivas Venigalla Portfolio",
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <PortfolioLanguage>{children}</PortfolioLanguage>
        <RingCursor />
      </body>
    </html>
  );
}
