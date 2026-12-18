/**
 * Confirmação e envio da restauração de uma versão.
 *
 * @module restore-version-form
 * @author presencia.com.br
 */
'use client';

import { restoreVersionAction } from '@/actions/versions';
import { Button } from '@/lib/_components/ui/button';
import { useActionState, type ReactNode } from 'react';
import { ActionFeedback } from './action-feedback';
import { Disclosure } from './disclosure';
import { WorkspaceField } from './workspace-field';

/**
 * "Restaurar" abre a confirmação (um `<details>`, que funciona sem JavaScript) com o valor que
 * volta, recebido em `children`. `current` é a versão que a tela leu; `workspaceId`, a empresa da sessão.
 */
export function RestoreVersionForm({
    subject,
    version,
    current,
    workspaceId,
    children,
}: {
    subject: string;
    version: number;
    current: number;
    workspaceId: string;
    children: ReactNode;
}) {
    const [state, action, pending] = useActionState(restoreVersionAction, null);

    return (
        <Disclosure summary="Restaurar">
            <form action={action} className="mt-3 flex flex-col gap-3">
                <input type="hidden" name="subject" value={subject} />
                <input type="hidden" name="version" value={version} />
                <input type="hidden" name="current" value={current} />
                <WorkspaceField workspaceId={workspaceId} />
                <p className="text-sm">Esta versão volta a valer, com este valor:</p>
                <div className="bg-secondary rounded-md p-3 text-sm whitespace-pre-line">
                    {children}
                </div>
                <ActionFeedback state={state} />
                <Button type="submit" size="sm" disabled={pending} className="self-start">
                    Confirmar restauração
                </Button>
            </form>
        </Disclosure>
    );
}
