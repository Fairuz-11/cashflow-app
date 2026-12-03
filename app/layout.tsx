import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { SessionProvider } from "@/components/providers/session-provider"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { ThemeScript } from "@/components/providers/theme-script"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "Cashflow — Aplikasi Pencatat Keuangan",
  description: "Aplikasi pencatat cashflow sederhana dan modern",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Cashflow",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: "/logocash.png",
    apple: "/logocash.png",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",        // needed for safe-area on iPhone
  themeColor: [
    { media: "(prefers-color-scheme: dark)",  color: "#0c0c0f" },
    { media: "(prefers-color-scheme: light)", color: "#f2f2f7" },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    /*
     * suppressHydrationWarning diperlukan karena next-themes menambahkan
     * class ke <html> di client sebelum hydration selesai.
     * Ini aman dan merupakan pola resmi dari next-themes.
     */
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/*
         * ThemeScript dijalankan synchronous sebelum paint pertama
         * untuk mencegah flash of wrong theme (FOWT).
         */}
        <ThemeScript />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
      </head>
      <body className="min-h-dvh antialiased">
        <ThemeProvider>
          <SessionProvider>
            {children}
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
