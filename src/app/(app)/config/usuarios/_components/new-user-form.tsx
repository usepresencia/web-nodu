/**
 * Formulário de pré-cadastro de pessoa da equipe.
 *
 * @module new-user-form
 * @author presencia.com.br
 */
'use client';

import { registerUserAction } from '@/actions/users';
import { Button } from '@/lib/_components/ui/button';
import { Checkbox } from '@/lib/_components/ui/checkbox';
import { Input } from '@/lib/_components/ui/input';
import { Label } from '@/lib/_components/ui/label';
import { useActionState } from 'react';
import { ROLE_LABELS, ROLES } from '../_utils/role-labels';

const SUCCESS =
    'Pessoa cadastrada. Peça para ela entrar pelo login da Presencia e usar "Esqueci minha senha" no primeiro acesso.';

/** Formulário com nome, e-mail e papéis; mostra o resultado e limpa os campos ao cadastrar. */
export function NewUserForm() {
    // A action no <form> faz o envio ser um POST mesmo antes da hidratação (sem dados na URL). O React
    // limpa o formulário ao fim da action; em caso de erro, `values` devolve o que foi digitado.
    const [state, action, pending] = useActionState(registerUserAction, null);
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
            {state?.ok === false && (
                <p role="alert" className="text-destructive text-sm">
                    {state.message}
                </p>
            )}
            {state?.ok === true && <p role="status">{SUCCESS}</p>}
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
            <fieldset className="flex flex-col gap-2" aria-describedby={describedBy('roles')}>
                <legend className="text-sm font-medium">Papéis</legend>
                {ROLES.map(role => (
                    <Label key={role} className="flex items-center gap-2 font-normal">
                        <Checkbox
                            name="roles"
                            value={role}
                            defaultChecked={kept.roles?.includes(role)}
                        />
                        {ROLE_LABELS[role]}
                    </Label>
                ))}
                {fieldError('roles')}
            </fieldset>
            <Button type="submit" disabled={pending} className="self-start">
                Cadastrar
            </Button>
        </form>
    );
}
