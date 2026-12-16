/**
 * Página de erro da aplicação: nenhum detalhe técnico chega à tela.
 *
 * @module error
 * @author presencia.com.br
 */
'use client';

import { NoticePage } from '@/lib/_components/notice-page';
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
        console.error(`Falha ao carregar a página: ${error.digest ?? error.name}`);
    }, [error]);

    return (
        <NoticePage
            title="Não foi possível carregar esta página"
            message="Não foi possível concluir esta operação."
            action={{ submit: async () => retry(), label: 'Tentar de novo' }}
        />
    );
}
