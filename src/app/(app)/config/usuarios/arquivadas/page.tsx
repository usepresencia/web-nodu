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
import Link from 'next/link';
import { RestoreButton } from '../_components/restore-button';

export const metadata: Metadata = { title: 'Pessoas arquivadas' };

/** Lista quem foi arquivado, com nome, e-mail e o botão Restaurar. */
export default async function ArchivedUsersPage() {
    const { workspace } = await requireRoles('owner');
    const { users } = await apiFetch('/users?archived=true', usersSchema);

    return (
        <div className="flex max-w-2xl flex-col gap-6">
            <h1 className="text-2xl font-semibold">Pessoas arquivadas</h1>
            <p className="text-muted-foreground text-sm">
                Restaurar devolve a pessoa à equipe com o acesso à NODU liberado.
            </p>
            {users.length === 0 ? (
                <p className="text-muted-foreground">Nenhuma pessoa arquivada.</p>
            ) : (
                <ul className="divide-y rounded-lg border">
                    {users.map(user => (
                        <li key={user.id} className="flex items-center justify-between gap-4 p-4">
                            <span className="flex flex-col gap-1">
                                <span className="font-medium">{user.name}</span>
                                <span className="text-muted-foreground text-sm">{user.email}</span>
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
            <Link href="/config/usuarios" className="text-primary underline">
                Voltar para usuários e acessos
            </Link>
        </div>
    );
}
