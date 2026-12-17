/**
 * Tela de pessoas arquivadas, com a opção de restaurar (só proprietário).
 *
 * @module page
 * @author presencia.com.br
 */
import { apiFetch } from '@/lib/api/client';
import { usersSchema } from '@/lib/api/schemas/users';
import { requireRoles } from '@/lib/auth/require-roles';
import type { Metadata } from 'next';
import { ConfigPage } from '../../_components/config-page';
import { RestoreButton } from '../_components/restore-button';

export const metadata: Metadata = { title: 'Pessoas arquivadas' };

/** Lista quem foi arquivado, com nome, e-mail e o botão Restaurar. */
export default async function ArchivedUsersPage() {
    const me = await requireRoles('owner');
    const { workspace } = me;
    const { users } = await apiFetch('/users?archived=true', usersSchema);

    return (
        <ConfigPage me={me} tab="usuarios" section="arquivadas">
            <div className="flex max-w-2xl flex-col gap-6">
                <h2 className="text-xl font-semibold">Pessoas arquivadas</h2>
                <p className="text-muted-foreground text-sm">
                    Restaurar devolve a pessoa à equipe com o acesso à NODU liberado.
                </p>
                {users.length === 0 ? (
                    <p className="text-muted-foreground">Nenhuma pessoa arquivada.</p>
                ) : (
                    <ul className="divide-y rounded-lg border">
                        {users.map(user => (
                            <li
                                key={user.id}
                                className="flex items-center justify-between gap-4 p-4"
                            >
                                <span className="flex flex-col gap-1">
                                    <span className="font-medium">{user.name}</span>
                                    <span className="text-muted-foreground text-sm">
                                        {user.email}
                                    </span>
                                </span>
                                <RestoreButton
                                    id={user.id}
                                    name={user.name}
                                    workspaceId={workspace.id}
                                />
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </ConfigPage>
    );
}
