/**
 * Página de erro da aplicação: nenhum detalhe técnico chega à tela.
 *
 * @module error
 * @author presencia.com.br
 */
'use client';
import { GENERIC_FAILURE_MESSAGE } from '@/lib/_utils/messages';

import { NoticePage } from '@/lib/_components/notice-page';
import { logError } from '@/lib/log';
import { TOO_MANY_REQUESTS_MESSAGE } from '@/lib/security/too-many-requests';
import { useEffect } from 'react';

/** Mostra a mensagem padrão de falha e oferece tentar carregar a página de novo. */
export default function ErrorPage({
    error,
    retry,
}: {
    error: Error & { digest?: string };
    /** Busca os dados da página de novo; `reset` só redesenharia o que já falhou. */
    retry: () => void;
}) {
    useEffect(() => {
        logError('Falha ao carregar a página', { digest: error.digest, error });
    }, [error]);

    // O proxy responde 429 a uma Server Action em `text/plain`; o Next a transforma em um Error com esta mensagem.
    const rateLimited = error.message === TOO_MANY_REQUESTS_MESSAGE;

    return (
        <NoticePage
            title={rateLimited ? 'Aguarde um pouco' : 'Não foi possível carregar esta página'}
            message={rateLimited ? TOO_MANY_REQUESTS_MESSAGE : GENERIC_FAILURE_MESSAGE}
            action={{ submit: async () => retry(), label: 'Tentar de novo' }}
        />
    );
}
