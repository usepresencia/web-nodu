/**
 * Server Actions da sessão.
 *
 * @module session
 * @author presencia.com.br
 */
'use server';

import { accessErrorPath } from '@/lib/auth/paths';
import { webAuth } from '@/lib/auth/web-auth';
import type { FinishedLogout } from '@usepresencia/auth/web';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

/** Encerra a sessão da NODU e leva ao logout do login central. */
export async function logoutAction(): Promise<void> {
    const store = await cookies();
    const auth = webAuth();
    let finished: FinishedLogout;
    try {
        finished = await auth.logout(store.get(auth.sessionCookieName)?.value);
    } catch (error) {
        console.error(`Falha ao sair: ${(error as Error).name}`);
        redirect(accessErrorPath('saida'));
    }
    store.set(finished.cookie.name, finished.cookie.value, finished.cookie.options);
    redirect(finished.url);
}
