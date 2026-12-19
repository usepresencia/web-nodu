/**
 * Lista da equipe com papéis e situação de cada pessoa.
 *
 * @module users-table
 * @author presencia.com.br
 */
import { CONFIG_ROUTES } from '@/lib/_utils/navigation/config-routes';
import type { User } from '@/lib/api/schemas/users';
import Link from 'next/link';
import { ROLE_LABELS } from '../../_utils/role-labels';
import { PersonSummary } from './person-summary';

/** Lista as pessoas com nome, e-mail, papéis e selos; cada linha leva ao detalhe. */
export function UsersTable({ users }: { users: User[] }) {
    return (
        <ul className="divide-y rounded-lg border">
            {users.map(user => (
                <li key={user.id}>
                    <Link
                        href={CONFIG_ROUTES.user(user.id)}
                        className="hover:bg-muted flex flex-col gap-1 p-4"
                    >
                        <PersonSummary name={user.name} email={user.email} />
                        <span className="flex flex-wrap items-center gap-2 text-sm">
                            {user.roles.map(role => (
                                <span key={role}>{ROLE_LABELS[role]}</span>
                            ))}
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
