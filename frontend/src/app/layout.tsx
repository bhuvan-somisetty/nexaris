import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { Footer } from "@/components/store/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nexaris-shopping.vercel.app"),
  title: {
    default: "Nexaris: Online shopping for electronics, fashion, home and more",
    template: "%s | Nexaris",
  },
  description:
    "Shop 2,000+ products across electronics, fashion, home & kitchen, beauty, sports, books and toys. Free delivery and easy 7-day returns.",
  openGraph: { siteName: "Nexaris", type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#111a2c",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        id="top"
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-page text-ink min-h-screen flex flex-col`}
      >
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              {children}
              <Footer />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
