import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Toaster } from '@/components/ui/sonner'
import { ThemeProvider } from '@/components/theme-provider'
import { Providers } from '@/components/providers'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'LifeMatch AI - AI Powered Insurance Advisor',
  description: 'Personalized Insurance Recommendations Powered by Artificial Intelligence. Find the most suitable insurance products using advanced AI analysis.',
  keywords: ['insurance', 'AI', 'recommendations', 'life insurance', 'financial planning'],
  authors: [{ name: 'LifeMatch AI' }],
  openGraph: {
    title: 'LifeMatch AI - AI Powered Insurance Advisor',
    description: 'Personalized Insurance Recommendations Powered by Artificial Intelligence',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Providers>
            {children}
          </Providers>
          <Toaster position="top-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  )
}
