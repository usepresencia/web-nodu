/**
 * Formulário de feriado da empresa: inclusão (data e nome) ou edição do nome.
 *
 * @module holiday-form
 * @author presencia.com.br
 */
'use client';

import { createHolidayAction, renameHolidayAction } from '@/actions/holidays';
import { Button } from '@/lib/_components/ui/button';
import { Input } from '@/lib/_components/ui/input';
import { Label } from '@/lib/_components/ui/label';
import type { Holiday } from '@/lib/api/schemas/holidays';
import { ActionFeedback } from '../../_components/action-feedback';
import { FieldError } from '../../_components/field-error';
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
    const describedBy = (field: string, id: string) =>
        errors[field]?.[0] ? `${id}-error` : undefined;

    return (
        <form action={action} className="flex flex-wrap items-start gap-4">
            {holiday?.id && <input type="hidden" name="id" value={holiday.id} />}
            <WorkspaceField workspaceId={workspaceId} />
            {!holiday && (
                <div className="flex flex-col gap-2">
                    <Label htmlFor={dateId}>Data</Label>
                    <Input
                        id={dateId}
                        name="date"
                        type="date"
                        required
                        defaultValue={kept.date?.[0] ?? ''}
                        aria-invalid={!!errors.date}
                        aria-describedby={describedBy('date', dateId)}
                    />
                    <FieldError field="date" errors={errors} id={`${dateId}-error`} />
                </div>
            )}
            <div className="flex min-w-48 flex-1 flex-col gap-2">
                <Label htmlFor={nameId}>Nome</Label>
                <Input
                    id={nameId}
                    name="name"
                    required
                    defaultValue={kept.name?.[0] ?? holiday?.name ?? ''}
                    aria-invalid={!!errors.name}
                    aria-describedby={describedBy('name', nameId)}
                />
                <FieldError field="name" errors={errors} id={`${nameId}-error`} />
            </div>
            <Button type="submit" disabled={pending} className="mt-8">
                {holiday ? 'Salvar' : 'Incluir feriado'}
            </Button>
            <div className="basis-full">
                <ActionFeedback state={state} />
            </div>
        </form>
    );
}
