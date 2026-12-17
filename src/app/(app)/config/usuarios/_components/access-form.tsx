/**
 * Formulário de acessos de uma pessoa: papéis, situação, telas ocultas e arquivamento.
 *
 * @module access-form
 * @author presencia.com.br
 */
'use client';

import { archiveUserAction, updateUserAccessAction, type UserActionState } from '@/actions/users';
import { Button } from '@/lib/_components/ui/button';
import { Checkbox } from '@/lib/_components/ui/checkbox';
import { Label } from '@/lib/_components/ui/label';
import type { userSchema } from '@/lib/api/schemas/users';
import { useActionState, useState, useTransition } from 'react';
import type { z } from 'zod';
import { WorkspaceField } from '../../_components/workspace-field';
import { ROLE_LABELS, ROLES } from '../../_utils/role-labels';
import { SCREEN_LABELS, SCREENS } from '../_utils/screen-labels';

/**
 * Edita os acessos da pessoa e a arquiva depois de uma confirmação; erros da API vão ao topo.
 * `workspaceId` é a empresa da sessão, conferida pelas ações no envio.
 */
export function AccessForm({
    user,
    workspaceId,
}: {
    user: z.infer<typeof userSchema>;
    workspaceId: string;
}) {
    // Só a falha da operação mais recente fica na tela.
    const [last, setLast] = useState<'save' | 'archive'>('save');
    // A própria Server Action vai ao `useActionState`: assim o formulário posta mesmo antes da hidratação.
    const [saveState, save, saving] = useActionState(
        updateUserAccessAction.bind(null, user.id),
        null,
    );
    const [archiveState, setArchiveState] = useState<UserActionState | null>(null);
    const [archiving, startArchive] = useTransition();
    const [confirming, setConfirming] = useState(false);

    const confirmArchive = () => {
        setConfirming(false);
        setLast('archive');
        startArchive(async () => setArchiveState(await archiveUserAction(user.id, workspaceId)));
    };

    // Se a API recusou, o React limpa o formulário; `values` devolve as marcações da pessoa.
    const kept = saveState?.ok === false ? saveState.values : undefined;
    const isChecked = (field: string, value: string, saved: boolean) =>
        kept ? (kept[field] ?? []).includes(value) : saved;

    const failure = last === 'save' ? saveState : archiveState;

    return (
        <div className="flex flex-col gap-6">
            <h2 className="text-xl font-semibold">Acessos de {user.name}</h2>
            <p className="text-muted-foreground text-sm">{user.email}</p>
            {failure?.ok === false && (
                <p role="alert" className="text-destructive text-sm">
                    {failure.message}
                </p>
            )}
            {saveState?.ok === true && <p role="status">Acessos salvos.</p>}
            <form action={save} onSubmit={() => setLast('save')} className="flex flex-col gap-4">
                <WorkspaceField workspaceId={workspaceId} />
                <fieldset className="flex flex-col gap-2">
                    <legend className="text-sm font-medium">Papéis</legend>
                    {ROLES.map(role => (
                        <Label key={role} className="flex items-center gap-2 font-normal">
                            <Checkbox
                                name="roles"
                                value={role}
                                defaultChecked={isChecked('roles', role, user.roles.includes(role))}
                            />
                            {ROLE_LABELS[role]}
                        </Label>
                    ))}
                </fieldset>
                <fieldset className="flex flex-col gap-2">
                    <legend className="text-sm font-medium">Situação</legend>
                    {/* A situação é do login central; sem conta lá, não há o que mudar. */}
                    {user.identityId === null ? (
                        <p className="text-muted-foreground text-sm">
                            Esta pessoa ainda não entrou na NODU. A situação poderá ser mudada
                            depois do primeiro acesso.
                        </p>
                    ) : (
                        <Label className="flex items-center gap-2 font-normal">
                            <Checkbox
                                name="active"
                                defaultChecked={isChecked('active', 'on', user.active)}
                            />
                            Ativa
                        </Label>
                    )}
                </fieldset>
                <fieldset className="flex flex-col gap-2">
                    <legend className="text-sm font-medium">Telas ocultas</legend>
                    {SCREENS.map(screen => (
                        <Label key={screen} className="flex items-center gap-2 font-normal">
                            <Checkbox
                                name="hiddenScreens"
                                value={screen}
                                defaultChecked={isChecked(
                                    'hiddenScreens',
                                    screen,
                                    user.hiddenScreens.includes(screen),
                                )}
                            />
                            {SCREEN_LABELS[screen]}
                        </Label>
                    ))}
                </fieldset>
                <Button type="submit" variant="save" disabled={saving} className="self-start">
                    Salvar
                </Button>
            </form>
            <section className="flex flex-col gap-3 border-t pt-4">
                {confirming ? (
                    <>
                        <p>{`Arquivar ${user.name}? Ela deixa de entrar na NODU e sai da lista.`}</p>
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="destructive"
                                disabled={archiving}
                                onClick={confirmArchive}
                            >
                                Confirmar
                            </Button>
                            <Button
                                type="button"
                                variant="cancel"
                                onClick={() => setConfirming(false)}
                            >
                                Cancelar
                            </Button>
                        </div>
                    </>
                ) : (
                    <Button
                        type="button"
                        variant="outline"
                        disabled={archiving}
                        onClick={() => setConfirming(true)}
                        className="self-start"
                    >
                        Arquivar pessoa
                    </Button>
                )}
            </section>
        </div>
    );
}
