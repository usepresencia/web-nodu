/**
 * Raiz do site, aonde a tela de produtos do login central leva com a empresa escolhida.
 *
 * @module page
 * @author presencia.com.br
 */
import { HOME_PATH, tenantLoginPath } from '@/lib/auth/paths';
import { sessionProfile } from '@/lib/auth/session';
import { tenantId } from '@/lib/auth/tenant-cookie';
import { redirect } from 'next/navigation';

/**
 * Vai ao início; com `empresa` diferente da sessão, entra de novo nela (a sessão é presa a uma
 * empresa). Sem acesso liberado na empresa da sessão, também entra na escolhida: é a saída da página
 * de acesso negado. Com `empresa` inválida, ignora.
 */
export default async function RootPage({
    searchParams,
}: {
    searchParams: Promise<{ empresa?: string }>;
}) {
    const { empresa } = await searchParams;
    const tenant = tenantId(empresa);
    if (tenant && tenant !== (await sessionProfile())?.workspace.id) {
        redirect(tenantLoginPath(tenant, HOME_PATH));
    }
    redirect(HOME_PATH);
}
