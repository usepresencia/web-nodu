/**
 * Exigência de papel nas páginas: quem não tem o papel recebe 404.
 *
 * @module require-roles
 * @author presencia.com.br
 */
import type { Me, Role } from '@/lib/api/schemas/me';
import { notFound } from 'next/navigation';
import 'server-only';
import { hasAnyRole } from './has-any-role';
import { requireSession } from './session';

/** Devolve o perfil se tiver ao menos um dos papéis; senão responde 404. */
export async function requireRoles(...roles: Role[]): Promise<Me> {
    const me = await requireSession();
    if (!hasAnyRole(me, roles)) notFound();
    return me;
}
