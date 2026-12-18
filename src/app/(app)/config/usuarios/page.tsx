/**
 * Tela "Usuários e acessos": equipe, convites pendentes do login central e convite (só proprietário).
 *
 * @module page
 * @author presencia.com.br
 */
import { apiFetch } from '@/lib/api/client';
import { AUTH_UNAVAILABLE_MESSAGE } from '@/lib/api/errors';
import type { Invitation } from '@/lib/api/schemas/access';
import { roleSchema } from '@/lib/api/schemas/me';
import { usersSchema } from '@/lib/api/schemas/users';
import { accessManagement } from '@/lib/auth/access-management';
import { accessToken } from '@/lib/auth/current-session';
import { requireRoles } from '@/lib/auth/require-roles';
import { currentCorrelationId } from '@/lib/correlation';
import { logError } from '@/lib/log';
import type { Metadata } from 'next';
import { unstable_rethrow } from 'next/navigation';
import { ConfigPage } from '../_components/config-page';
import { ROLE_LABELS, ROLES } from '../_utils/role-labels';
import { NewUserForm } from './_components/new-user-form';
import { type PendingInvitation, PendingInvitations } from './_components/pending-invitations';
import { RestoredNotice } from './_components/restored-notice';
import { UsersTable } from './_components/users-table';

export const metadata: Metadata = { title: 'Usuários e acessos' };

const DAY_MS = 24 * 60 * 60 * 1000;

/** "expira em N dias" (arredondado para cima) ou "expirado". */
function validity(invitation: Invitation, now: number): string {
    const days = Math.ceil((Date.parse(invitation.expiresAt) - now) / DAY_MS);
    if (invitation.expired || days <= 0) return 'expirado';
    return days === 1 ? 'expira em 1 dia' : `expira em ${days} dias`;
}

/** Os convites pendentes do auth prontos para a tela; `null` quando o auth não respondeu. */
async function pendingInvitations(workspaceId: string): Promise<PendingInvitation[] | null> {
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
                    validity: validity(invitation, now),
                };
            });
    } catch (error) {
        // Sessão encerrada (401) redireciona: o erro do `redirect()` precisa seguir até o Next.
        unstable_rethrow(error);
        logError('Falha ao listar convites', {
            route: '/config/usuarios',
            correlationId: await currentCorrelationId(),
            error,
        });
        return null;
    }
}

/** Mostra a equipe ativa por nome, a legenda dos papéis, os convites pendentes e o convite. */
export default async function UsersPage({
    searchParams,
}: {
    searchParams: Promise<{ restaurada?: string }>;
}) {
    const me = await requireRoles('owner');
    const { workspace } = me;
    const { restaurada } = await searchParams;
    const [{ users, activeCount }, invitations] = await Promise.all([
        apiFetch('/users?archived=false', usersSchema),
        pendingInvitations(workspace.id),
    ]);

    return (
        <ConfigPage me={me} tab="usuarios" section="pessoas">
            <div className="flex max-w-2xl flex-col gap-6">
                <h2 className="text-xl font-semibold">Usuários e acessos</h2>
                <RestoredNotice show={restaurada === '1'} />
                <p className="text-muted-foreground">
                    {activeCount} {activeCount === 1 ? 'pessoa ativa' : 'pessoas ativas'}
                </p>
                <ul aria-label="Legenda dos papéis" className="flex flex-wrap gap-3 text-sm">
                    {ROLES.map(role => (
                        <li key={role} className="bg-secondary rounded-full px-3 py-1">
                            {ROLE_LABELS[role]}
                        </li>
                    ))}
                </ul>
                <UsersTable users={users} />
                <section aria-labelledby="convites" className="flex flex-col gap-4">
                    <h3 id="convites" className="text-lg font-semibold">
                        Convites pendentes
                    </h3>
                    {invitations ? (
                        <PendingInvitations invitations={invitations} workspaceId={workspace.id} />
                    ) : (
                        <p role="alert" className="text-destructive text-sm">
                            {AUTH_UNAVAILABLE_MESSAGE}
                        </p>
                    )}
                </section>
                <section className="flex flex-col gap-4">
                    <h3 className="text-lg font-semibold">Convidar pessoa</h3>
                    <NewUserForm workspaceId={workspace.id} />
                </section>
            </div>
        </ConfigPage>
    );
}
