import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { SmoothScroll } from '@/components/motion/smooth-scroll'
import { ScrollThumb } from '@/components/motion/scroll-thumb'
import { Preloader } from '@/components/motion/preloader'
import { Cursor } from '@/components/motion/cursor'
import { SiteHeader } from '@/components/site-header'
import './globals.css'

const ppMori = localFont({
  src: [
    { path: '../public/fonts/ppmori-extralight.otf', weight: '200', style: 'normal' },
    { path: '../public/fonts/ppmori-extralightitalic.otf', weight: '200', style: 'italic' },
    { path: '../public/fonts/ppmori-regular.otf', weight: '400', style: 'normal' },
    { path: '../public/fonts/ppmori-regularitalic.otf', weight: '400', style: 'italic' },
    { path: '../public/fonts/ppmori-semibold.otf', weight: '600', style: 'normal' },
    { path: '../public/fonts/ppmori-semibolditalic.otf', weight: '600', style: 'italic' },
  ],
  variable: '--font-mori',
  display: 'swap',
})

const newake = localFont({
  src: '../public/fonts/NewakeFont.otf',
  variable: '--font-newake',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://shreychandpa.vercel.app'),
  title: {
    default: 'Shrey Chandpa — Designer & Creative Developer, Mumbai',
    template: '%s — Shrey Chandpa',
  },
  description:
    'A designer and creative developer from Mumbai, India. Websites that tell a story through images, colour and type — web development, UI/UX, branding and consulting.',
  keywords: ['Shrey Chandpa', 'creative developer', 'web designer Mumbai', 'Next.js', 'WebGL', 'portfolio'],
  authors: [{ name: 'Shrey Chandpa' }],
  openGraph: {
    title: 'Shrey Chandpa — Designer & Creative Developer',
    description: 'Born to create digital art. Websites that tell a story.',
    images: ['/work/orm-dashboard-poster.webp'],
    type: 'website',
  },
  icons: { icon: '/icon.svg' },
}

export const viewport: Viewport = {
  themeColor: '#0d0d0f',
  colorScheme: 'light',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${ppMori.variable} ${newake.variable} bg-background`}>
      <body className="antialiased">
        <Preloader />
        <SiteHeader />
        <SmoothScroll />
        <ScrollThumb />
        <Cursor />
        <div className="page-grain" aria-hidden="true" />
        <main id="main">{children}</main>
        {process.env.VERCEL === '1' && <Analytics />}
      </body>
    </html>
  )
}
