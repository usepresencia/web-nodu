/**
 * Lista das pessoas arquivadas com restauração.
 * @module archived-users-list
 * @author presencia.com.br
 */
import { EmptyState } from '@/lib/_components/empty-state';
import type { User } from '@/lib/api/schemas/users';
import { PersonSummary } from './person-summary';
import { RestoreButton } from './restore-button';
/** Lista pessoas arquivadas e suas ações de restauração. */
export function ArchivedUsersList({ users, workspaceId }: { users: User[]; workspaceId: string }) {
    return (
        <>
            {users.length === 0 ? (
                <EmptyState
                    title="Nenhuma pessoa arquivada."
                    description="As pessoas arquivadas aparecem aqui e podem ser restauradas."
                />
            ) : (
                <ul className="divide-y rounded-lg border">
                    {users.map(user => (
                        <li key={user.id} className="flex items-center justify-between gap-4 p-4">
                            <PersonSummary name={user.name} email={user.email} />
                            <RestoreButton
                                id={user.id}
                                name={user.name}
                                workspaceId={workspaceId}
                            />
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}
