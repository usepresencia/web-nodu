/**
 * Página de sessão encerrada.
 *
 * @module page
 * @author presencia.com.br
 */
import { logoutAction } from '@/actions/session';
import { NoticePage } from '@/lib/_components/notice-page';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Sessão encerrada' };

/**
 * Avisa que a sessão terminou. Entrar de novo passa pela saída completa (sessão, tokens e cookies
 * da NODU apagados, logout no login central), para nenhum resto da sessão velha voltar.
 */
export default async function SessionEndedPage() {
    return (
        <NoticePage
            title="Sua sessão terminou"
            message="Entre de novo para continuar."
            action={{ submit: logoutAction, label: 'Entrar de novo' }}
        />
    );
}
