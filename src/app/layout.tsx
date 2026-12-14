/**
 * Layout raiz: idioma, fonte Outfit e tema NODU.
 *
 * @module layout
 * @author presencia.com.br
 */
import type { Metadata } from 'next';
import localFont from 'next/font/local';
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

/** Estrutura HTML comum a todas as páginas. */
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="pt-BR" className={outfit.variable}>
            <body className="bg-background text-foreground antialiased">{children}</body>
        </html>
    );
}
