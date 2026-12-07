import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { copy } from "@/lib/copy";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: copy.meta.title,
  description: copy.meta.description,
  icons: { icon: "/brand/isotipo.svg", apple: "/icons/apple-touch-icon.png" },
  // iOS home-screen launch: standalone window with the app name.
  appleWebApp: { capable: true, title: copy.pwa.name, statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Lets the page reach the screen edges so `env(safe-area-inset-*)` reports the gesture bar / home indicator (the bottom nav needs it).
  viewportFit: "cover",
  themeColor: "#f2efe7",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
