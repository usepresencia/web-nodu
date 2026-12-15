/**
 * Papel principal da pessoa, o que vai para o login central.
 *
 * @module product-role
 * @author presencia.com.br
 */
import type { Role } from '@/lib/api/schemas/me';

const PRIORITY: readonly Role[] = ['owner', 'strategy', 'sales', 'performance'];

/** Papel principal pela prioridade Proprietário > Estratégico > Comercial > Tráfego pago; nulo sem papéis. */
export function productRole(roles: readonly Role[]): Role | null {
    return PRIORITY.find(role => roles.includes(role)) ?? null;
}
