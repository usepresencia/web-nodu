/**
 * Botão que arquiva ou desarquiva um registro, com o aviso da recusa.
 *
 * @module archive-toggle
 * @author presencia.com.br
 */
'use client';

import { Button } from '@/lib/_components/ui/button';
import type { ActionState } from '@/lib/api/form-state';
import { useActionState } from 'react';
import { ActionFeedback } from './action-feedback';
import { WorkspaceField } from './workspace-field';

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
    label: customLabel,
    title,
}: {
    action: (previous: ActionState | null, form: FormData) => Promise<ActionState>;
    id: string;
    name: string;
    workspaceId: string;
    archived?: boolean;
    label?: string;
    title?: string;
}) {
    const [state, formAction, pending] = useActionState(action, null);
    const label = customLabel ?? (archived ? 'Desarquivar' : 'Arquivar');

    return (
        <form action={formAction} className="flex flex-col items-end gap-1">
            <input type="hidden" name="id" value={id} />
            <WorkspaceField workspaceId={workspaceId} />
            {state?.ok === false && <ActionFeedback state={state} />}
            <Button
                title={title}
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
