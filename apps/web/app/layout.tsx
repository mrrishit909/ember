import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "EMBER", description: "EMBER: wildfire behavior and community risk digital twin. All data is synthetic." };
export const viewport: Viewport = { themeColor: "#11100F", width: "device-width", initialScale: 1 };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
