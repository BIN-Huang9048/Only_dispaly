import React from "react"
import type { Metadata } from 'next'
import { Instrument_Sans, Instrument_Serif, JetBrains_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  display: 'swap',
  variable: '--font-instrument'
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  display: 'swap',
  variable: '--font-instrument-serif'
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: 'swap',
  variable: '--font-jetbrains'
});

export const metadata: Metadata = {
  title: '锐鹰数视 RuiYing — AI 智能数据可视化平台',
  description: '上传数据 → AI 分析字段 → 智能推荐可视化需求 → 一键生成交互式数据看板。零门槛数据分析，团队协作开箱即用。',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh-CN">
      <head>
        {/* Preconnect to Vercel Blob for faster image loading */}
        <link rel="preconnect" href="https://hebbkx1anhila5yf.public.blob.vercel-storage.com" crossOrigin="anonymous" />
        {/* Preconnect to Vercel Analytics */}
        <link rel="preconnect" href="https://va.vercel-scripts.com" crossOrigin="anonymous" />
        {/* Critical CSS inlined — eliminates render-blocking round-trip for above-fold styles */}
        <style dangerouslySetInnerHTML={{
          __html: `:root{--background:oklch(0.06 0.008 260);--foreground:oklch(0.94 0.005 90);--card:oklch(0.09 0.008 260);--card-foreground:oklch(0.94 0.005 90);--popover:oklch(0.09 0.008 260);--popover-foreground:oklch(0.94 0.005 90);--primary:oklch(0.94 0.005 90);--primary-foreground:oklch(0.06 0.008 260);--secondary:oklch(0.12 0.008 260);--secondary-foreground:oklch(0.94 0.005 90);--muted:oklch(0.12 0.008 260);--muted-foreground:oklch(0.55 0.015 90);--accent:oklch(0.14 0.01 260);--accent-foreground:oklch(0.94 0.005 90);--destructive:oklch(0.577 0.245 27.325);--border:oklch(0.18 0.008 260);--input:oklch(0.14 0.008 260);--ring:oklch(0.94 0.005 90);--radius:0.25rem;--sidebar:oklch(0.06 0.008 260);--sidebar-foreground:oklch(0.94 0.005 90);--sidebar-primary:oklch(0.94 0.005 90);--sidebar-primary-foreground:oklch(0.06 0.008 260);--sidebar-accent:oklch(0.12 0.008 260);--sidebar-accent-foreground:oklch(0.94 0.005 90);--sidebar-border:oklch(0.18 0.008 260);--sidebar-ring:oklch(0.55 0.015 90);--font-sans:var(--font-instrument),'Instrument Sans',system-ui,sans-serif;--font-mono:var(--font-jetbrains),'JetBrains Mono',monospace;--font-display:var(--font-instrument-serif),'Instrument Serif',Georgia,serif}*,::before,::after{box-sizing:border-box;border-width:0;border-style:solid;border-color:var(--border)}html{scroll-behavior:smooth}body{background:var(--background);color:var(--foreground);-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}`,
        }} />
      </head>
      <body className={`${instrumentSans.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
