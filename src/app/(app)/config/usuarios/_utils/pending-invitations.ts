/**
 * Carregamento dos convites pendentes do login central.
 * @module pending-invitations
 * @author presencia.com.br
 */
import { CONFIG_ROUTES } from '@/lib/_utils/navigation/config-routes';
import { roleSchema } from '@/lib/api/schemas/me';
import { accessManagement } from '@/lib/auth/access-management';
import { accessToken } from '@/lib/auth/current-session';
import { currentCorrelationId } from '@/lib/correlation';
import { logError } from '@/lib/log';
import { unstable_rethrow } from 'next/navigation';
import { ROLE_LABELS } from '../../_utils/role-labels';
import type { PendingInvitation } from '../_components/pending-invitations';
import { invitationValidity } from './invitation-validity';
/** Os convites pendentes do auth prontos para a tela; `null` quando o auth não respondeu. */
export async function pendingInvitations(workspaceId: string): Promise<PendingInvitation[] | null> {
    try {
        const { invitations } = await accessManagement(
            await accessToken(),
            workspaceId,
        ).listMembers();
        const now = Date.now();
        return invitations
            .filter(invitation => invitation.status === 'pending')
            .map(invitation => {
                const role = roleSchema.safeParse(invitation.role);
                return {
                    id: invitation.id,
                    email: invitation.email,
                    roleLabel: role.success ? ROLE_LABELS[role.data] : invitation.role,
                    validity: invitationValidity(invitation, now),
                };
            });
    } catch (error) {
        unstable_rethrow(error);
        logError('Falha ao listar convites', {
            route: CONFIG_ROUTES.users,
            correlationId: await currentCorrelationId(),
            error,
        });
        return null;
    }
}
