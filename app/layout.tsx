import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Header from '../components/layout/header';
import Footer from '@/components/layout/footer';
import ActionSidebar from '@/components/layout/action-sidebar';
import { Toaster } from '@/components/ui/toaster';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';

const inter = Inter({ subsets: ['latin', 'vietnamese'] })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'),
  title: 'Hệ thống quản lý khoa học',
  icons: {
    icon: '/img/favicon.png',
  },
  description: 'Created by ttrunghieu97',
  openGraph: {
    title: 'Hệ thống quản lý khoa học',
    description: 'Created by ttrunghieu97',
    images: [
      {
        url: '/img/favicon.png',
        width: 800,
        height: 600,
        alt: 'Hệ thống quản lý khoa học - TTrU',
      },
    ],
    type: 'website',
  },
  generator: 'ttrunghieu97'
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://www.google.com" />
      </head>
      <body className={`${inter.className} bg-white text-foreground antialiased`}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-amber-500 focus:px-4 focus:py-2 focus:text-white focus:shadow-lg"
        >
          Chuyển đến nội dung chính
        </a>
        <Header />
        <main id="main-content">
          {children}
        </main>
        <ActionSidebar />
        <Footer />
        <Toaster />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
