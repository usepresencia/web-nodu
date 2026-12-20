/**
 * Tela "Usuários e acessos": equipe, convites pendentes do login central e convite (só proprietário).
 *
 * @module page
 * @author presencia.com.br
 */
import { SectionTitle } from '../_components/section-title';

import { apiFetch } from '@/lib/api/client';
import { AUTH_UNAVAILABLE_MESSAGE } from '@/lib/api/errors';
import { usersSchema } from '@/lib/api/schemas/users';
import { requireRoles } from '@/lib/auth/require-roles';
import type { Metadata } from 'next';
import { ConfigPage } from '../_components/config-page';
import { NewUserForm } from './_components/new-user-form';
import { PendingInvitations } from './_components/pending-invitations';
import { RestoredNotice } from './_components/restored-notice';
import { RolesLegend } from './_components/roles-legend';
import { UsersTable } from './_components/users-table';
import { pendingInvitations } from './_utils/pending-invitations';

/** Metadados da página. */
export const metadata: Metadata = { title: 'Usuários e acessos' };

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
                <SectionTitle className="text-xl font-semibold">Usuários e acessos</SectionTitle>
                <RestoredNotice show={restaurada === '1'} />
                <p className="text-muted-foreground">
                    {activeCount} {activeCount === 1 ? 'pessoa ativa' : 'pessoas ativas'}
                </p>
                <RolesLegend />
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
