/**
 * Formulário de convite de pessoa da equipe pelo login central.
 *
 * @module new-user-form
 * @author presencia.com.br
 */
'use client';

import { inviteUserAction } from '@/actions/invitations';
import { Button } from '@/lib/_components/ui/button';
import { Input } from '@/lib/_components/ui/input';
import { Label } from '@/lib/_components/ui/label';
import { ActionFeedback } from '../../_components/action-feedback';
import { FieldError } from '../../_components/field-error';
import { FormField } from '../../_components/form-field';
import { WorkspaceField } from '../../_components/workspace-field';
import { useFormAction } from '../../_hooks/use-form-action';
import { fieldAria } from '../../_utils/field-aria';
import { ROLE_LABELS, ROLES } from '../../_utils/role-labels';

/**
 * Formulário com nome, e-mail e um papel; mostra o resultado e limpa os campos ao convidar.
 * `workspaceId` é a empresa da sessão, conferida pela ação no envio.
 */
export function NewUserForm({ workspaceId }: { workspaceId: string }) {
    const { state, action, pending, errors, kept } = useFormAction(inviteUserAction);

    return (
        <form action={action} className="flex flex-col gap-4">
            <WorkspaceField workspaceId={workspaceId} />
            <ActionFeedback state={state} />
            <FormField id="name" field="name" label="Nome" errors={errors}>
                <Input
                    id="name"
                    name="name"
                    defaultValue={kept.name?.[0]}
                    required
                    {...fieldAria(errors, 'name', 'name')}
                />
            </FormField>
            <FormField id="email" field="email" label="E-mail" errors={errors}>
                <Input
                    id="email"
                    name="email"
                    type="email"
                    defaultValue={kept.email?.[0]}
                    required
                    {...fieldAria(errors, 'email', 'email')}
                />
            </FormField>
            <fieldset className="flex flex-col gap-2" {...fieldAria(errors, 'role', 'role')}>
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
                <FieldError field="role" errors={errors} id="role-error" />
            </fieldset>
            <Button type="submit" disabled={pending} className="self-start">
                Convidar
            </Button>
        </form>
    );
}
