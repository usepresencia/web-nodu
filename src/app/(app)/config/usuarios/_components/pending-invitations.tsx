/**
 * Convites pendentes do login central, com Reenviar e Cancelar.
 *
 * @module pending-invitations
 * @author presencia.com.br
 */
'use client';

import { cancelInvitationAction, resendInvitationAction } from '@/actions/users';
import { Button } from '@/lib/_components/ui/button';
import { WorkspaceField } from '@/lib/_components/workspace-field';
import { useActionState, useState } from 'react';

/** Um convite como a tela o mostra: o papel já vem com o rótulo e a validade já vem em texto. */
export type PendingInvitation = {
    id: string;
    email: string;
    roleLabel: string;
    validity: string;
};

/** Ações de um convite; cada botão é um formulário POST, que funciona antes da hidratação. */
function InvitationActions({ id, workspaceId }: { id: string; workspaceId: string }) {
    const [last, setLast] = useState<'resend' | 'cancel'>('resend');
    const [resent, resend, resending] = useActionState(resendInvitationAction.bind(null, id), null);
    const [cancelled, cancel, cancelling] = useActionState(
        cancelInvitationAction.bind(null, id),
        null,
    );
    // Vale o resultado do último botão usado, para um erro antigo não esconder o sucesso seguinte.
    const state = last === 'cancel' ? cancelled : resent;

    return (
        <div className="flex flex-col items-end gap-1">
            {state?.ok === false && (
                <p role="alert" className="text-destructive text-sm">
                    {state.message}
                </p>
            )}
            {state?.ok === true && <p role="status">{state.message}</p>}
            <div className="flex gap-2">
                <form action={resend} onSubmit={() => setLast('resend')}>
                    <WorkspaceField workspaceId={workspaceId} />
                    <Button type="submit" variant="outline" size="sm" disabled={resending}>
                        Reenviar
                    </Button>
                </form>
                <form action={cancel} onSubmit={() => setLast('cancel')}>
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
        return <p className="text-muted-foreground text-sm">Nenhum convite pendente.</p>;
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
