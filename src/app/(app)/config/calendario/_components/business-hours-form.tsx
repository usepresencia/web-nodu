/**
 * Formulário do expediente: início e fim do dia útil.
 *
 * @module business-hours-form
 * @author presencia.com.br
 */
'use client';

import { saveSettingAction } from '@/actions/settings';
import { Button } from '@/lib/_components/ui/button';
import { Input } from '@/lib/_components/ui/input';
import { Label } from '@/lib/_components/ui/label';
import type { Settings } from '@/lib/api/schemas/settings';
import { FieldError } from '../../_components/field-error';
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
    const { state, action, pending, errors, kept } = useFormAction(saveSettingAction);
    const describedBy = (field: string) => (errors[field]?.[0] ? `${field}-error` : undefined);

    return (
        <form action={action} className="flex max-w-xl flex-col gap-4">
            <SettingFormHeader
                settingKey="business_hours"
                version={version}
                workspaceId={workspaceId}
                state={state}
            />
            <div className="flex flex-wrap gap-4">
                <div className="flex flex-col gap-2">
                    <Label htmlFor="start">Início</Label>
                    <Input
                        id="start"
                        name="start"
                        type="time"
                        required
                        defaultValue={kept.start?.[0] ?? hours.start}
                        aria-invalid={!!errors.start}
                        aria-describedby={describedBy('start')}
                    />
                    <FieldError field="start" errors={errors} />
                </div>
                <div className="flex flex-col gap-2">
                    <Label htmlFor="end">Fim</Label>
                    <Input
                        id="end"
                        name="end"
                        type="time"
                        required
                        defaultValue={kept.end?.[0] ?? hours.end}
                        aria-invalid={!!errors.end}
                        aria-describedby={describedBy('end')}
                    />
                    <FieldError field="end" errors={errors} />
                </div>
            </div>
            <Button type="submit" disabled={pending} className="self-start">
                Salvar
            </Button>
        </form>
    );
}
