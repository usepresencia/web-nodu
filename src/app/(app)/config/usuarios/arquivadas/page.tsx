/**
 * Tela de pessoas arquivadas, com a opção de restaurar (só proprietário).
 *
 * @module page
 * @author presencia.com.br
 */
import { SectionTitle } from '../../_components/section-title';

import { apiFetch } from '@/lib/api/client';
import { usersSchema } from '@/lib/api/schemas/users';
import { requireRoles } from '@/lib/auth/require-roles';
import type { Metadata } from 'next';
import { ConfigPage } from '../../_components/config-page';
import { ArchivedUsersList } from '../_components/archived-users-list';

/** Metadados da página. */
export const metadata: Metadata = { title: 'Pessoas arquivadas' };

/** Lista quem foi arquivado, com nome, e-mail e o botão Restaurar. */
export default async function ArchivedUsersPage() {
    const me = await requireRoles('owner');
    const { workspace } = me;
    const { users } = await apiFetch('/users?archived=true', usersSchema);

    return (
        <ConfigPage me={me} tab="usuarios" section="arquivadas">
            <div className="flex max-w-2xl flex-col gap-6">
                <SectionTitle className="text-xl font-semibold">Pessoas arquivadas</SectionTitle>
                <p className="text-muted-foreground text-sm">
                    Restaurar devolve a pessoa à equipe com o acesso à NODU liberado.
                </p>
                <ArchivedUsersList users={users} workspaceId={workspace.id} />
            </div>
        </ConfigPage>
    );
}
