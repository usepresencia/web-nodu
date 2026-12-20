/**
 * Convites pendentes do login central, com Reenviar e Cancelar.
 *
 * @module pending-invitations
 * @author presencia.com.br
 */
'use client';
import { EmptyState } from '@/lib/_components/empty-state';

import { cancelInvitationAction, resendInvitationAction } from '@/actions/invitations';
import { Button } from '@/lib/_components/ui/button';
import { useActionState } from 'react';
import { ActionFeedback } from '../../_components/action-feedback';
import { WorkspaceField } from '../../_components/workspace-field';
import { useLatestResult } from '../_hooks/use-latest-result';

/** Um convite como a tela o mostra: o papel já vem com o rótulo e a validade já vem em texto. */
export type PendingInvitation = {
    id: string;
    email: string;
    roleLabel: string;
    validity: string;
};

/** Ações de um convite; cada botão é um formulário POST, que funciona antes da hidratação. */
function InvitationActions({ id, workspaceId }: { id: string; workspaceId: string }) {
    const [resent, resend, resending] = useActionState(resendInvitationAction.bind(null, id), null);
    const [cancelled, cancel, cancelling] = useActionState(
        cancelInvitationAction.bind(null, id),
        null,
    );
    const { track, result: state } = useLatestResult({ resend: resent, cancel: cancelled });

    return (
        <div className="flex flex-col items-end gap-1">
            <ActionFeedback state={state} />
            <div className="flex gap-2">
                <form action={resend} onSubmit={() => track('resend')}>
                    <WorkspaceField workspaceId={workspaceId} />
                    <Button type="submit" variant="outline" size="sm" disabled={resending}>
                        Reenviar
                    </Button>
                </form>
                <form action={cancel} onSubmit={() => track('cancel')}>
                    <WorkspaceField workspaceId={workspaceId} />
                    <Button type="submit" variant="outline" size="sm" disabled={cancelling}>
                        Cancelar
                    </Button>
                </form>
            </div>
        </div>
    );
}

/** Lista os convites pendentes com e-mail, papel, validade e as ações de cada um. */
export function PendingInvitations({
    invitations,
    workspaceId,
}: {
    invitations: PendingInvitation[];
    /** Empresa da sessão, conferida pelas ações no envio. */
    workspaceId: string;
}) {
    if (invitations.length === 0) {
        return (
            <EmptyState
                title="Nenhum convite pendente."
                description="Use Convidar pessoa abaixo para dar acesso à equipe."
            />
        );
    }
    return (
        <ul className="divide-y rounded-lg border">
            {invitations.map(invitation => (
                <li key={invitation.id} className="flex items-center justify-between gap-4 p-4">
                    <div className="flex flex-col gap-1">
                        <span className="font-medium">{invitation.email}</span>
                        <span className="text-muted-foreground flex gap-2 text-sm">
                            <span>{invitation.roleLabel}</span>
                            <span>{invitation.validity}</span>
                        </span>
                    </div>
                    <InvitationActions id={invitation.id} workspaceId={workspaceId} />
                </li>
            ))}
        </ul>
    );
}
