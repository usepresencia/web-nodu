/**
 * Layout de /config: só Proprietário e Estratégico entram; as demais telas herdam o 404.
 *
 * @module layout
 * @author presencia.com.br
 */
import { requireRoles } from '@/lib/auth/require-roles';
import type { ReactNode } from 'react';

/** Barra quem não tem acesso e devolve a página. */
export default async function ConfigLayout({ children }: Readonly<{ children: ReactNode }>) {
    await requireRoles('owner', 'strategy');
    return children;
}
