/**
 * Página de erro da aplicação: nenhum detalhe técnico chega à tela.
 *
 * @module error
 * @author presencia.com.br
 */
'use client';

import { NoticePage } from '@/lib/_components/notice-page';
import { HOME_PATH } from '@/lib/auth/paths';
import { useEffect } from 'react';

/** Mostra a mensagem padrão de falha e oferece voltar ao início. */
export default function ErrorPage({
    error,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error(`Falha ao carregar a página: ${error.digest ?? error.name}`);
    }, [error]);

    return (
        <NoticePage
            title="Não foi possível carregar esta página"
            message="Não foi possível concluir esta operação."
            action={{ href: HOME_PATH, label: 'Tentar de novo' }}
        />
    );
}
