/**
 * Página de falha no login ou na saída.
 *
 * @module page
 * @author presencia.com.br
 */
import { logoutAction } from '@/actions/session';
import { NoticePage, type NoticePageProps } from '@/lib/_components/notice-page';
import { HOME_PATH } from '@/lib/auth/paths';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Erro de acesso' };

/** Entrar de novo pela saída completa, sem cookie nem token da tentativa anterior. */
const RETRY_LOGIN = { submit: logoutAction, label: 'Entrar de novo' };

const INVALID_LOGIN: NoticePageProps = {
    title: 'Não foi possível entrar',
    message: 'O pedido de acesso expirou ou já foi usado.',
    action: RETRY_LOGIN,
};

const PROBLEMS: Record<string, NoticePageProps> = {
    indisponivel: {
        title: 'A NODU está indisponível',
        message: 'Tente entrar novamente em instantes.',
        action: RETRY_LOGIN,
    },
    saida: {
        title: 'Não foi possível sair',
        message: 'Sua sessão continua aberta. Tente sair de novo em instantes.',
        action: { href: HOME_PATH, label: 'Voltar à NODU' },
    },
};

/** Mostra o problema pelo `motivo` da URL; motivo desconhecido conta como login inválido. */
export default async function AccessErrorPage({
    searchParams,
}: {
    searchParams: Promise<{ motivo?: string }>;
}) {
    const motivo = (await searchParams).motivo ?? '';
    const problem = Object.hasOwn(PROBLEMS, motivo) ? PROBLEMS[motivo] : INVALID_LOGIN;
    return <NoticePage {...problem} />;
}
