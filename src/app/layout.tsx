import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Overpass } from "next/font/google";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import "./globals.css";

// Overpass is modelled on Highway Gothic, the US road-sign face: day titles and
// the "next stop" sign. Atkinson Hyperlegible keeps body text readable on a
// phone in bright sun.
const overpass = Overpass({
  variable: "--font-overpass",
  subsets: ["latin"],
  weight: ["600", "800"],
});

const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Phoenix to San Francisco",
  description: "Our road trip: Dec 26 – Jan 1 · 6 nights · 7 friends.",
  applicationName: "Road trip",
  appleWebApp: { capable: true, title: "Road trip", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  // Matches the header (white surface); light-only for now.
  themeColor: "#ffffff",
  colorScheme: "light",
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${overpass.variable} ${atkinson.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
