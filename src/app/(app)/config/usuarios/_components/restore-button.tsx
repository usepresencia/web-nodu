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

/** Restaura a pessoa arquivada e mostra a recusa da API, se houver. */
export function RestoreButton({
    id,
    identityId,
    name,
}: {
    id: string;
    identityId: string | null;
    name: string;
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
                title={`Restaurar ${name}`}
                onClick={() =>
                    startTransition(async () => setState(await restoreUserAction(id, identityId)))
                }
            >
                Restaurar
            </Button>
        </div>
    );
}
