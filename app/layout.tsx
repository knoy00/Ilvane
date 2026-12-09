import type { Metadata } from 'next'
import { Bodoni_Moda, Manrope } from 'next/font/google'
import './globals.css'

const display = Bodoni_Moda({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--ff-display' })
const sans = Manrope({ subsets: ['latin'], variable: '--ff-sans' })

export const metadata: Metadata = {
  title: 'Ilvane Nocturne | Automatic watch in 18k rose gold',
  description: 'A hand-finished automatic watch with a sunburst dial and small seconds. A concept brand for a frontend portfolio.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="bg-white font-sans antialiased">{children}</body>
    </html>
  )
}
