/**
 * Tela de acessos de uma pessoa (só proprietário).
 *
 * @module page
 * @author presencia.com.br
 */
import { isUuid } from '@/lib/_utils/is-uuid';
import { apiFetch } from '@/lib/api/client';
import { usersSchema } from '@/lib/api/schemas/users';
import { requireRoles } from '@/lib/auth/require-roles';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ConfigPage } from '../../_components/config-page';
import { AccessForm } from '../_components/access-form';

export const metadata: Metadata = { title: 'Acessos da pessoa' };

/** Carrega a pessoa ativa pelo id (a API não tem busca individual); 404 se não existir. */
export default async function UserAccessPage({ params }: { params: Promise<{ id: string }> }) {
    const me = await requireRoles('owner');
    const { workspace } = me;
    const { id } = await params;
    if (!isUuid(id)) notFound();
    const { users } = await apiFetch('/users?archived=false', usersSchema);
    const user = users.find(candidate => candidate.id === id);
    if (!user) notFound();

    return (
        <ConfigPage me={me} tab="usuarios" section="pessoas">
            <div className="flex max-w-2xl flex-col gap-6">
                <AccessForm user={user} workspaceId={workspace.id} />
            </div>
        </ConfigPage>
    );
}
