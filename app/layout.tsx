import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { SessionProvider } from "@/components/providers/SessionProvider"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export const metadata: Metadata = {
  title: "St. Philipe Academic",
  description: "Coaching Centre Management System",
  icons: {
    icon: "/St-philipes-main-logo.png",
    shortcut: "/St-philipes-main-logo.png",
    apple: "/St-philipes-main-logo.png",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`h-full ${inter.variable}`}>
      <body className="h-full bg-background text-foreground antialiased font-[family-name:var(--font-inter)]">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  )
}
