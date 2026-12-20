/**
 * Server Actions da sessão.
 *
 * @module session
 * @author presencia.com.br
 */
'use server';

import { serverEnv } from '@/config/env.server';
import { accessErrorPath } from '@/lib/auth/paths';
import { TENANT_COOKIE } from '@/lib/auth/tenant-cookie';
import { webAuth } from '@/lib/auth/web-auth';
import { currentCorrelationId } from '@/lib/correlation';
import { logError } from '@/lib/log';
import type { FinishedLogout } from '@usepresencia/auth/web';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

/**
 * Encerra a sessão da NODU de verdade: apaga a sessão no Redis, revoga o refresh token, apaga
 * todos os cookies da NODU (sessão, transações de login e última empresa) e leva ao logout do
 * login central. É também o caminho dos botões de entrar de novo, para nenhum cookie velho
 * prender a pessoa numa sessão que já acabou.
 */
export async function logoutAction(): Promise<void> {
    const store = await cookies();
    const auth = webAuth();
    let finished: FinishedLogout;
    try {
        finished = await auth.logout(store.get(auth.sessionCookieName)?.value);
    } catch (error) {
        logError('Falha ao sair', {
            route: 'logoutAction',
            correlationId: await currentCorrelationId(),
            error,
        });
        redirect(accessErrorPath('saida'));
    }
    const prefix = `${serverEnv().AUTH_CLIENT_ID}-`;
    for (const { name } of store.getAll()) {
        const ownCookie = name.startsWith(prefix) || name === TENANT_COOKIE;
        if (ownCookie && name !== finished.cookie.name) store.delete(name);
    }
    store.set(finished.cookie.name, finished.cookie.value, finished.cookie.options);
    redirect(finished.url);
}
