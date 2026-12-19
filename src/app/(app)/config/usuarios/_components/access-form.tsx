/**
 * Formulário de acessos de uma pessoa: papéis, situação, telas ocultas e arquivamento.
 *
 * @module access-form
 * @author presencia.com.br
 */
'use client';

import { SectionTitle } from '../../_components/section-title';

import { archiveUserAction, updateUserAccessAction } from '@/actions/users';
import { Button } from '@/lib/_components/ui/button';
import { Checkbox } from '@/lib/_components/ui/checkbox';
import { Label } from '@/lib/_components/ui/label';
import type { User } from '@/lib/api/schemas/users';
import { useActionState } from 'react';
import { ActionFeedback } from '../../_components/action-feedback';
import { WorkspaceField } from '../../_components/workspace-field';
import { useFormAction } from '../../_hooks/use-form-action';
import { ROLE_LABELS, ROLES } from '../../_utils/role-labels';
import { useLatestResult } from '../_hooks/use-latest-result';
import { SCREEN_LABELS, SCREENS } from '../_utils/screen-labels';
import { ArchiveUserSection } from './archive-user-section';
import { CheckboxGroup } from './checkbox-group';

/**
 * Edita os acessos da pessoa e a arquiva depois de uma confirmação; erros da API vão ao topo.
 * `workspaceId` é a empresa da sessão, conferida pelas ações no envio.
 */
export function AccessForm({ user, workspaceId }: { user: User; workspaceId: string }) {
    const {
        state: saveState,
        action: save,
        pending: saving,
        checked,
    } = useFormAction(updateUserAccessAction.bind(null, user.id));
    const [archiveState, archive, archiving] = useActionState(
        archiveUserAction.bind(null, user.id),
        null,
    );
    const { track, result } = useLatestResult({ save: saveState, archive: archiveState });

    return (
        <div className="flex flex-col gap-6">
            <SectionTitle className="text-xl font-semibold">Acessos de {user.name}</SectionTitle>
            <p className="text-muted-foreground text-sm">{user.email}</p>
            <ActionFeedback state={result} />
            <form action={save} onSubmit={() => track('save')} className="flex flex-col gap-4">
                <WorkspaceField workspaceId={workspaceId} />
                <CheckboxGroup
                    legend="Papéis"
                    name="roles"
                    options={ROLES.map(value => ({ value, label: ROLE_LABELS[value] }))}
                    checked={value =>
                        checked(
                            'roles',
                            user.roles.some(role => role === value),
                            value,
                        )
                    }
                />
                <fieldset className="flex flex-col gap-2">
                    <legend className="text-sm font-medium">Situação</legend>
                    {user.identityId === null ? (
                        <p className="text-muted-foreground text-sm">
                            Esta pessoa ainda não entrou na NODU. A situação poderá ser mudada
                            depois do primeiro acesso.
                        </p>
                    ) : (
                        <Label className="flex items-center gap-2 font-normal">
                            <Checkbox
                                name="active"
                                defaultChecked={checked('active', user.active)}
                            />
                            Ativa
                        </Label>
                    )}
                </fieldset>
                <CheckboxGroup
                    legend="Telas ocultas"
                    name="hiddenScreens"
                    options={SCREENS.map(value => ({ value, label: SCREEN_LABELS[value] }))}
                    checked={value =>
                        checked(
                            'hiddenScreens',
                            user.hiddenScreens.some(screen => screen === value),
                            value,
                        )
                    }
                />
                <Button type="submit" variant="save" disabled={saving} className="self-start">
                    Salvar
                </Button>
            </form>
            <ArchiveUserSection
                name={user.name}
                workspaceId={workspaceId}
                action={archive}
                pending={archiving}
                onSubmit={() => track('archive')}
            />
        </div>
    );
}
