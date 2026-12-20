/**
 * Formulário de feriado da empresa: inclusão (data e nome) ou edição do nome.
 *
 * @module holiday-form
 * @author presencia.com.br
 */
'use client';

import { FormField } from '../../_components/form-field';
import { fieldAria } from '../../_utils/field-aria';

import { createHolidayAction, renameHolidayAction } from '@/actions/holidays';
import { Button } from '@/lib/_components/ui/button';
import { Input } from '@/lib/_components/ui/input';
import type { Holiday } from '@/lib/api/schemas/holidays';
import { ActionFeedback } from '../../_components/action-feedback';
import { WorkspaceField } from '../../_components/workspace-field';
import { useFormAction } from '../../_hooks/use-form-action';

/** Sem `holiday`, inclui um feriado novo (data e nome); com ele, só renomeia. `workspaceId` é a empresa da sessão. */
export function HolidayForm({ workspaceId, holiday }: { workspaceId: string; holiday?: Holiday }) {
    const { state, action, pending, errors, kept } = useFormAction(
        holiday ? renameHolidayAction : createHolidayAction,
    );
    const suffix = holiday?.id ? `-${holiday.id}` : '';
    const dateId = `date${suffix}`;
    const nameId = `name${suffix}`;

    return (
        <form action={action} className="flex flex-wrap items-start gap-4">
            {holiday?.id && <input type="hidden" name="id" value={holiday.id} />}
            <WorkspaceField workspaceId={workspaceId} />
            {!holiday && (
                <FormField
                    id={dateId}
                    field="date"
                    label="Data"
                    errors={errors}
                    className="flex flex-col gap-2"
                >
                    <Input
                        id={dateId}
                        name="date"
                        type="date"
                        required
                        defaultValue={kept.date?.[0] ?? ''}
                        {...fieldAria(errors, 'date', dateId)}
                    />
                </FormField>
            )}
            <FormField
                id={nameId}
                field="name"
                label="Nome"
                errors={errors}
                className="flex min-w-48 flex-1 flex-col gap-2"
            >
                <Input
                    id={nameId}
                    name="name"
                    required
                    defaultValue={kept.name?.[0] ?? holiday?.name ?? ''}
                    {...fieldAria(errors, 'name', nameId)}
                />
            </FormField>
            <Button type="submit" disabled={pending} className="mt-8">
                {holiday ? 'Salvar' : 'Incluir feriado'}
            </Button>
            <div className="basis-full">
                <ActionFeedback state={state} />
            </div>
        </form>
    );
}
