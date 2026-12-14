/**
 * Página de endereço não encontrado.
 *
 * @module not-found
 * @author presencia.com.br
 */
import { NoticePage } from '@/lib/_components/notice-page';
import { HOME_PATH } from '@/lib/auth/paths';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Página não encontrada' };

/** Avisa que o endereço não existe e leva ao início. */
export default function NotFoundPage() {
    return (
        <NoticePage
            title="Página não encontrada"
            message="Confira o endereço ou volte ao início."
            action={{ href: HOME_PATH, label: 'Voltar ao início' }}
        />
    );
}
