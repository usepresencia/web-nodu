/**
 * Página de empresa que não usa a NODU, escolhida na tela de produtos do login central.
 *
 * @module page
 * @author presencia.com.br
 */
import { serverEnv } from '@/config/env.server';
import { NoticePage } from '@/lib/_components/notice-page';
import { authProductsUrl } from '@/lib/auth/paths';
import { requireSession } from '@/lib/auth/session';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Empresa sem a NODU' };

/** Diz qual empresa usa a NODU e leva de volta à tela de produtos. */
export default async function NoEnvironmentPage() {
    const { workspace } = await requireSession();
    return (
        <NoticePage
            title="Esta empresa não usa a NODU"
            message={`A NODU está disponível para a empresa ${workspace.name}.`}
            action={{
                href: authProductsUrl(serverEnv().AUTH_ISSUER),
                label: 'Voltar aos produtos',
            }}
        />
    );
}
