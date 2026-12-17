/**
 * Formulário de convite de pessoa da equipe pelo login central.
 *
 * @module new-user-form
 * @author presencia.com.br
 */
'use client';

import { inviteUserAction } from '@/actions/users';
import { Button } from '@/lib/_components/ui/button';
import { Input } from '@/lib/_components/ui/input';
import { Label } from '@/lib/_components/ui/label';
import { WorkspaceField } from '@/lib/_components/workspace-field';
import { ROLE_LABELS, ROLES } from '@/lib/_utils/role-labels';
import { useActionState } from 'react';

/**
 * Formulário com nome, e-mail e um papel; mostra o resultado e limpa os campos ao convidar.
 * `workspaceId` é a empresa da sessão, conferida pela ação no envio.
 */
export function NewUserForm({ workspaceId }: { workspaceId: string }) {
    // A action no <form> faz o envio ser um POST mesmo antes da hidratação (sem dados na URL). O React
    // limpa o formulário ao fim da action; em caso de erro, `values` devolve o que foi digitado.
    const [state, action, pending] = useActionState(inviteUserAction, null);
    const kept = state?.ok === false ? (state.values ?? {}) : {};

    const errors = state && !state.ok ? (state.fieldErrors ?? {}) : {};
    const fieldError = (field: string) => {
        const message = errors[field]?.[0];
        return message ? (
            <p id={`${field}-error`} className="text-destructive text-sm">
                {message}
            </p>
        ) : null;
    };
    const describedBy = (field: string) => (errors[field]?.[0] ? `${field}-error` : undefined);

    return (
        <form action={action} className="flex flex-col gap-4">
            <WorkspaceField workspaceId={workspaceId} />
            {state?.ok === false && (
                <p role="alert" className="text-destructive text-sm">
                    {state.message}
                </p>
            )}
            {state?.ok === true && <p role="status">{state.message}</p>}
            <div className="flex flex-col gap-2">
                <Label htmlFor="name">Nome</Label>
                <Input
                    id="name"
                    name="name"
                    defaultValue={kept.name?.[0]}
                    required
                    aria-invalid={!!errors.name}
                    aria-describedby={describedBy('name')}
                />
                {fieldError('name')}
            </div>
            <div className="flex flex-col gap-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                    id="email"
                    name="email"
                    type="email"
                    defaultValue={kept.email?.[0]}
                    required
                    aria-invalid={!!errors.email}
                    aria-describedby={describedBy('email')}
                />
                {fieldError('email')}
            </div>
            <fieldset className="flex flex-col gap-2" aria-describedby={describedBy('role')}>
                <legend className="text-sm font-medium">Papel</legend>
                {ROLES.map(role => (
                    <Label key={role} className="flex items-center gap-2 font-normal">
                        <input
                            type="radio"
                            name="role"
                            value={role}
                            required
                            defaultChecked={kept.role?.includes(role)}
                            className="accent-primary size-4"
                        />
                        {ROLE_LABELS[role]}
                    </Label>
                ))}
                {fieldError('role')}
            </fieldset>
            <Button type="submit" disabled={pending} className="self-start">
                Convidar
            </Button>
        </form>
    );
}
