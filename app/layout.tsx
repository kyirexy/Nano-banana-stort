import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { LanguageProvider } from "@/contexts/language-context"
import GlobalNavbar from "@/components/global-navbar"
import "./globals.css"

export const metadata: Metadata = {
  title: "nano-banana-story - AI 绘本创作平台",
  description: "用 AI 创造属于你的故事世界 | Create your story world with AI",
  generator: "nano-banana-story",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <LanguageProvider>
          <GlobalNavbar />
          <main className="pt-16">
            <Suspense fallback={null}>{children}</Suspense>
          </main>
          <Analytics />
        </LanguageProvider>
      </body>
    </html>
  )
}
