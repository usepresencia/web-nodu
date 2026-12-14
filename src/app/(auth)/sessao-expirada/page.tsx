/**
 * Página de sessão encerrada.
 *
 * @module page
 * @author presencia.com.br
 */
import { NoticePage } from '@/lib/_components/notice-page';
import { loginPath, safeReturnTo } from '@/lib/auth/paths';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Sessão encerrada' };

/** Avisa que a sessão terminou e leva de volta ao login, preservando o caminho interno. */
export default async function SessionEndedPage({
    searchParams,
}: {
    searchParams: Promise<{ returnTo?: string }>;
}) {
    const returnTo = safeReturnTo((await searchParams).returnTo);
    return (
        <NoticePage
            title="Sua sessão terminou"
            message="Entre de novo para continuar."
            action={{ href: loginPath(returnTo), label: 'Entrar de novo' }}
        />
    );
}
