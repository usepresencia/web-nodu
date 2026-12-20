/**
 * Raiz de /config: leva cada papel à sua primeira aba.
 *
 * @module page
 * @author presencia.com.br
 */
import { requireRoles } from '@/lib/auth/require-roles';
import { redirect } from 'next/navigation';
import { visibleTabs } from './_utils/config-tabs';

/** Redireciona para a primeira aba que a pessoa vê. */
export default async function ConfigRoot() {
    const me = await requireRoles('owner', 'strategy');
    redirect(visibleTabs(me)[0]!.href);
}
