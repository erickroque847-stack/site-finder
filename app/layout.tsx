import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'SITE FINDER | Prospecção e Criação de Sites',
  description: 'Encontre empresas sem site e crie páginas de alta conversão em segundos.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body className="bg-slate-950 text-white antialiased">{children}</body>
    </html>
  )
}
