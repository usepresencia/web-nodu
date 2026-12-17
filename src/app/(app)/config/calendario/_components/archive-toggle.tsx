/**
 * Botão que arquiva ou desarquiva um registro, com o aviso da recusa.
 *
 * @module archive-toggle
 * @author presencia.com.br
 */
'use client';

import { ActionFeedback } from '@/lib/_components/action-feedback';
import { Button } from '@/lib/_components/ui/button';
import { WorkspaceField } from '@/lib/_components/workspace-field';
import type { ActionState } from '@/lib/actions/action-state';
import { useActionState } from 'react';

/**
 * Formulário de um botão: "Arquivar" (ou "Desarquivar", com `archived`) o registro `id`, chamado
 * `name`, pela `action` recebida; `workspaceId` é a empresa da sessão, conferida pela ação.
 */
export function ArchiveToggle({
    action,
    id,
    name,
    workspaceId,
    archived = false,
}: {
    action: (previous: ActionState | null, form: FormData) => Promise<ActionState>;
    id: string;
    name: string;
    workspaceId: string;
    archived?: boolean;
}) {
    const [state, formAction, pending] = useActionState(action, null);
    const label = archived ? 'Desarquivar' : 'Arquivar';

    return (
        <form action={formAction} className="flex flex-col items-end gap-1">
            <input type="hidden" name="id" value={id} />
            <WorkspaceField workspaceId={workspaceId} />
            {state?.ok === false && <ActionFeedback state={state} />}
            <Button
                type="submit"
                variant="outline"
                size="sm"
                disabled={pending}
                aria-label={`${label} ${name}`}
            >
                {label}
            </Button>
        </form>
    );
}
