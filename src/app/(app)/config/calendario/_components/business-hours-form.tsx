/**
 * Formulário do expediente: início e fim do dia útil.
 *
 * @module business-hours-form
 * @author presencia.com.br
 */
'use client';

import { FormField } from '../../_components/form-field';
import { fieldAria } from '../../_utils/field-aria';

import { saveBusinessHoursAction } from '@/actions/settings';
import { Button } from '@/lib/_components/ui/button';
import { Input } from '@/lib/_components/ui/input';
import type { Settings } from '@/lib/api/schemas/settings';
import { SettingFormHeader } from '../../_components/setting-form-header';
import { useFormAction } from '../../_hooks/use-form-action';

/** Expediente com o valor efetivo e a versão lidos; `workspaceId` é a empresa da sessão. */
export function BusinessHoursForm({
    workspaceId,
    hours,
    version,
}: {
    workspaceId: string;
    hours: Settings['business_hours']['value'];
    version: number;
}) {
    const { state, action, pending, errors, kept } = useFormAction(saveBusinessHoursAction);

    return (
        <form action={action} className="flex max-w-xl flex-col gap-4">
            <SettingFormHeader version={version} workspaceId={workspaceId} state={state} />
            <div className="flex flex-wrap gap-4">
                <FormField
                    id="start"
                    field="start"
                    label="Início"
                    errors={errors}
                    className="flex flex-col gap-2"
                >
                    <Input
                        id="start"
                        name="start"
                        type="time"
                        required
                        defaultValue={kept.start?.[0] ?? hours.start}
                        {...fieldAria(errors, 'start', 'start')}
                    />
                </FormField>
                <FormField
                    id="end"
                    field="end"
                    label="Fim"
                    errors={errors}
                    className="flex flex-col gap-2"
                >
                    <Input
                        id="end"
                        name="end"
                        type="time"
                        required
                        defaultValue={kept.end?.[0] ?? hours.end}
                        {...fieldAria(errors, 'end', 'end')}
                    />
                </FormField>
            </div>
            <Button type="submit" disabled={pending} className="self-start">
                Salvar
            </Button>
        </form>
    );
}
