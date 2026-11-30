import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bocor: Malaysia's lost water, and the leak in your home",
  description:
    "More than a third of Malaysia's treated water is lost before billing. See it state by state, test your own meter for leaks, and report the ones you see.",
};

export const viewport: Viewport = { themeColor: "#17263A", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-MY">
      <body>{children}</body>
    </html>
  );
}
