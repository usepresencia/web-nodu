/**
 * Página de quem entrou mas ainda não tem o acesso liberado.
 *
 * @module page
 * @author presencia.com.br
 */
import { NoticePage } from '@/lib/_components/notice-page';
import { LOGIN_PATH } from '@/lib/auth/paths';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Acesso' };

/** Avisa que o acesso ainda não foi liberado e oferece entrar com outra conta. */
export default function AccessDeniedPage() {
    return (
        <NoticePage
            title="Seu acesso ainda não foi liberado"
            message="Fale com o administrador."
            action={{ href: LOGIN_PATH, label: 'Entrar com outra conta' }}
        />
    );
}
