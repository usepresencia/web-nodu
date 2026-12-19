/**
 * restore-button.
 * @module restore-button
 * @author presencia.com.br
 */
'use client';
import { restoreUserAction } from '@/actions/users';
import { ArchiveToggle } from '../../_components/archive-toggle';
/** Restaura a pessoa arquivada por formulário POST. */
export function RestoreButton({
    id,
    name,
    workspaceId,
}: {
    id: string;
    name: string;
    workspaceId: string;
}) {
    return (
        <ArchiveToggle
            action={restoreUserAction.bind(null, id)}
            id={id}
            name={name}
            workspaceId={workspaceId}
            label="Restaurar"
            title={`Restaurar ${name} e liberar o acesso`}
        />
    );
}
