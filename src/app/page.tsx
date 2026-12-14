/**
 * Raiz do site, aonde a tela de produtos do login central leva com a empresa escolhida.
 *
 * @module page
 * @author presencia.com.br
 */
import { HOME_PATH, NO_ENVIRONMENT_PATH } from '@/lib/auth/paths';
import { requireSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';

/** Vai ao início; com `empresa` de outra empresa que não a da NODU, avisa que ela não a usa. */
export default async function RootPage({
    searchParams,
}: {
    searchParams: Promise<{ empresa?: string }>;
}) {
    const { empresa } = await searchParams;
    if (empresa && empresa !== (await requireSession()).workspace.id) {
        redirect(NO_ENVIRONMENT_PATH);
    }
    redirect(HOME_PATH);
}
