import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SwiftHook - Find Your Spark ✨',
  description: 'A beautiful, modern dating application built with SwiftUI and React. Find meaningful connections with people nearby.',
  keywords: 'dating, app, swipe, matches, chat, relationships, mobile',
  authors: [{ name: 'SwiftHook Team' }],
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
  themeColor: '#F24167',
  openGraph: {
    title: 'SwiftHook - Find Your Spark ✨',
    description: 'A beautiful, modern dating application. Try our interactive web demo now!',
    type: 'website',
    url: 'https://phillygm76.github.io/SwiftHook-Dating_App-MVP/',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'SwiftHook Dating App',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SwiftHook - Find Your Spark ✨',
    description: 'A beautiful, modern dating application. Try our interactive web demo now!',
    images: ['/og-image.jpg'],
  },
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/manifest.json',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}