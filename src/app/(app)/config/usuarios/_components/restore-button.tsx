/**
 * Botão que restaura uma pessoa arquivada.
 *
 * @module restore-button
 * @author presencia.com.br
 */
'use client';

import { restoreUserAction } from '@/actions/users';
import { Button } from '@/lib/_components/ui/button';
import type { ActionState } from '@/lib/actions/action-state';
import { useState, useTransition } from 'react';
import { ActionFeedback } from '../../_components/action-feedback';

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
    const [state, setState] = useState<ActionState | null>(null);
    const [pending, startTransition] = useTransition();

    return (
        <div className="flex flex-col items-end gap-1">
            <ActionFeedback state={state} />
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
