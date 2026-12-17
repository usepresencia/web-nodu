/**
 * Layout raiz: idioma, fonte Outfit e tema NODU.
 *
 * @module layout
 * @author presencia.com.br
 */
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { connection } from 'next/server';
import './globals.css';

const outfit = localFont({
    src: './fonts/Outfit-Variable.ttf',
    variable: '--font-outfit',
    display: 'swap',
});

export const metadata: Metadata = {
    title: { default: 'NODU', template: '%s | NODU' },
    description: 'Gestão da agência: Comercial, Operacional, Tráfego e Portal do cliente.',
    robots: { index: false, follow: false },
};

/**
 * Estrutura HTML comum a todas as páginas. `connection()` torna toda página dinâmica, para o Next
 * aplicar o nonce da CSP nos scripts (página pré-renderizada não tem nonce).
 */
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    await connection();
    return (
        <html lang="pt-BR" className={outfit.variable}>
            <body className="bg-background text-foreground antialiased">{children}</body>
        </html>
    );
}
