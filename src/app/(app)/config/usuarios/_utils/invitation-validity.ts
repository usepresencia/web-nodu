/**
 * Cálculo puro da validade dos convites.
 * @module invitation-validity
 * @author presencia.com.br
 */
import type { Invitation } from '@/lib/api/schemas/access';
const DAY_MS = 24 * 60 * 60 * 1000;

/** "expira em N dias" (arredondado para cima) ou "expirado". */
export function invitationValidity(invitation: Invitation, now: number): string {
    const days = Math.ceil((Date.parse(invitation.expiresAt) - now) / DAY_MS);
    if (invitation.expired || days <= 0) return 'expirado';
    return days === 1 ? 'expira em 1 dia' : `expira em ${days} dias`;
}
