/**
 * Botão que restaura uma pessoa arquivada.
 *
 * @module restore-button
 * @author presencia.com.br
 */
'use client';

import { restoreUserAction, type UserActionState } from '@/actions/users';
import { Button } from '@/lib/_components/ui/button';
import { useState, useTransition } from 'react';

/**
 * Restaura a pessoa arquivada e mostra a recusa da API, se houver. `workspaceId` é a empresa da
 * sessão, conferida pela ação.
 */
export function RestoreButton({
    id,
    name,
    workspaceId,
}: {
    id: string;
    name: string;
    workspaceId: string;
}) {
    const [state, setState] = useState<UserActionState | null>(null);
    const [pending, startTransition] = useTransition();

    return (
        <div className="flex flex-col items-end gap-1">
            {state?.ok === false && (
                <p role="alert" className="text-destructive text-sm">
                    {state.message}
                </p>
            )}
            <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                title={`Restaurar ${name} e liberar o acesso`}
                onClick={() =>
                    startTransition(async () => setState(await restoreUserAction(id, workspaceId)))
                }
            >
                Restaurar
            </Button>
        </div>
    );
}
