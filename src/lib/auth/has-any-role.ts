/**
 * Utilitários compartilhados de has-any-role.
 *
 * @module has-any-role
 * @author presencia.com.br
 */
import type { Me, Role } from '@/lib/api/schemas/me';
/** Confere se algum dos papéis exigidos pertence ao perfil. */
export function hasAnyRole(me: Me, roles?: readonly Role[]): boolean {
    return roles === undefined || me.roles.some(role => roles.includes(role));
}
