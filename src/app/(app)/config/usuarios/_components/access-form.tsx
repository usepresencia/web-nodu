/**
 * Formulário de acessos de uma pessoa: papéis, situação, telas ocultas e arquivamento.
 *
 * @module access-form
 * @author presencia.com.br
 */
'use client';

import { archiveUserAction, updateUserAccessAction } from '@/actions/users';
import { Button } from '@/lib/_components/ui/button';
import { Checkbox } from '@/lib/_components/ui/checkbox';
import { Label } from '@/lib/_components/ui/label';
import type { userSchema } from '@/lib/api/schemas/users';
import { useActionState, useState, useTransition, type FormEvent } from 'react';
import type { z } from 'zod';
import { ROLE_LABELS, ROLES } from '../_utils/role-labels';
import { SCREEN_LABELS, SCREENS } from '../_utils/screen-labels';

/** Edita os acessos da pessoa e a arquiva depois de uma confirmação; erros da API vão ao topo. */
export function AccessForm({ user }: { user: z.infer<typeof userSchema> }) {
    const [saveState, save] = useActionState(updateUserAccessAction.bind(null, user.id), null);
    const [archiveState, archive] = useActionState(archiveUserAction.bind(null, user.id), null);
    const [saving, startSave] = useTransition();
    const [archiving, startArchive] = useTransition();
    const [confirming, setConfirming] = useState(false);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startSave(() => save(data));
    };
    const confirmArchive = () => {
        setConfirming(false);
        startArchive(() => archive(new FormData()));
    };

    const failure = [saveState, archiveState].find(state => state?.ok === false);

    return (
        <div className="flex flex-col gap-6">
            <h1 className="text-2xl font-semibold">Acessos de {user.name}</h1>
            <p className="text-muted-foreground text-sm">{user.email}</p>
            {failure?.ok === false && (
                <p role="alert" className="text-destructive text-sm">
                    {failure.message}
                </p>
            )}
            {saveState?.ok === true && <p role="status">Acessos salvos.</p>}
            <form onSubmit={submit} className="flex flex-col gap-4">
                <fieldset className="flex flex-col gap-2">
                    <legend className="text-sm font-medium">Papéis</legend>
                    {ROLES.map(role => (
                        <Label key={role} className="flex items-center gap-2 font-normal">
                            <Checkbox
                                name="roles"
                                value={role}
                                defaultChecked={user.roles.includes(role)}
                            />
                            {ROLE_LABELS[role]}
                        </Label>
                    ))}
                </fieldset>
                <fieldset className="flex flex-col gap-2">
                    <legend className="text-sm font-medium">Situação</legend>
                    <Label className="flex items-center gap-2 font-normal">
                        <Checkbox name="active" defaultChecked={user.active} />
                        Ativa
                    </Label>
                </fieldset>
                <fieldset className="flex flex-col gap-2">
                    <legend className="text-sm font-medium">Telas ocultas</legend>
                    {SCREENS.map(screen => (
                        <Label key={screen} className="flex items-center gap-2 font-normal">
                            <Checkbox
                                name="hiddenScreens"
                                value={screen}
                                defaultChecked={user.hiddenScreens.includes(screen)}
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
