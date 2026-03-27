import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import { Sidebar } from '@/components/sidebar'
import { Toaster } from 'sonner'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })

export const metadata: Metadata = {
  title: 'Gestão de Resíduos Industriais',
  description: 'Sistema interno de gestão de resíduos industriais',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex bg-gray-50/50">
        <Sidebar />
        <main className="flex-1 overflow-auto pt-14 lg:pt-0">
          {children}
        </main>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  )
}

