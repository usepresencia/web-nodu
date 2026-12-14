/**
 * Lista da equipe com papéis e situação de cada pessoa.
 *
 * @module users-table
 * @author presencia.com.br
 */
import type { userSchema } from '@/lib/api/schemas/users';
import Link from 'next/link';
import type { z } from 'zod';
import { ROLE_LABELS } from '../_utils/role-labels';

/** Lista as pessoas com nome, e-mail, papéis e selos; cada linha leva ao detalhe. */
export function UsersTable({ users }: { users: z.infer<typeof userSchema>[] }) {
    return (
        <ul className="divide-y rounded-lg border">
            {users.map(user => (
                <li key={user.id}>
                    <Link
                        href={`/config/usuarios/${user.id}`}
                        className="hover:bg-muted flex flex-col gap-1 p-4"
                    >
                        <span className="font-medium">{user.name}</span>
                        <span className="text-muted-foreground text-sm">{user.email}</span>
                        <span className="flex flex-wrap items-center gap-2 text-sm">
                            {user.roles.map(role => (
                                <span key={role}>{ROLE_LABELS[role]}</span>
                            ))}
                            {user.pending && (
                                <span className="bg-secondary rounded-full px-2 py-0.5 text-xs">
                                    Aguardando primeiro acesso
                                </span>
                            )}
                            {!user.active && (
                                <span className="text-muted-foreground text-xs">Inativa</span>
                            )}
                        </span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
