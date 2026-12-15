/**
 * Página de quem entrou mas ainda não tem o acesso liberado.
 *
 * @module page
 * @author presencia.com.br
 */
import { logoutAction } from '@/actions/session';
import { NoticePage } from '@/lib/_components/notice-page';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Acesso não liberado' };

/** Avisa que o acesso ainda não foi liberado e permite sair para entrar com outra conta. */
export default function AccessDeniedPage() {
    return (
        <NoticePage
            title="Seu acesso ainda não foi liberado"
            message="Fale com o responsável pelo acesso."
            action={{ submit: logoutAction, label: 'Sair e entrar com outra conta' }}
        />
    );
}
