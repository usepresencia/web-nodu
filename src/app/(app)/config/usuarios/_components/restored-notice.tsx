/**
 * Aviso de pessoa restaurada, anunciado por uma região de status.
 *
 * @module restored-notice
 * @author presencia.com.br
 */
'use client';
import { CONFIG_ROUTES } from '@/lib/_utils/navigation/config-routes';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const MESSAGE = 'Pessoa restaurada, com o acesso liberado de novo.';

/**
 * A região `role="status"` já está na página, vazia; o texto entra no cliente (assim os leitores de
 * tela o anunciam) e o `restaurada=1` sai da URL, para o aviso não voltar ao recarregar ou voltar.
 */
export function RestoredNotice({ show }: { show: boolean }) {
    const router = useRouter();
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!show) return;
        setTimeout(() => setMessage(MESSAGE), 0);
        router.replace(CONFIG_ROUTES.users, { scroll: false });
    }, [show, router]);

    return <p role="status">{message}</p>;
}
