/**
 * Nomes dos papéis como aparecem na interface.
 *
 * @module role-labels
 * @author presencia.com.br
 */
import type { Role } from '@/lib/api/schemas/me';

/** Nome de cada papel em português. */
export const ROLE_LABELS: Record<Role, string> = {
    admin: 'Administrador',
    sales: 'Comercial',
    strategy: 'Estratégico',
    performance: 'Tráfego pago',
};

/** Papéis na ordem em que a legenda e o formulário os mostram. */
export const ROLES = Object.keys(ROLE_LABELS) as Role[];
