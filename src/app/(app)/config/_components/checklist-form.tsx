/**
 * Formulário do checklist de publicação: um item por linha, no formato `código | nome`.
 *
 * @module checklist-form
 * @author presencia.com.br
 */
'use client';

import { saveSettingAction } from '@/actions/settings';
import { Button } from '@/lib/_components/ui/button';
import { Label } from '@/lib/_components/ui/label';
import { Textarea } from '@/lib/_components/ui/textarea';
import type { Settings } from '@/lib/api/schemas/settings';
import { useFormAction } from '../_hooks/use-form-action';
import { checklistText } from '../_utils/checklist-text';
import { FieldError } from './field-error';
import { SettingFormHeader } from './setting-form-header';

/** Checklist em texto, com o valor efetivo e a versão lidos; `workspaceId` é a empresa da sessão. */
export function ChecklistForm({
    workspaceId,
    items,
    version,
}: {
    workspaceId: string;
    items: Settings['publication_checklist']['value'];
    version: number;
}) {
    const { state, action, pending, errors, kept } = useFormAction(saveSettingAction);

    return (
        <form action={action} className="flex max-w-xl flex-col gap-4">
            <SettingFormHeader
                settingKey="publication_checklist"
                version={version}
                workspaceId={workspaceId}
                state={state}
            />
            <div className="flex flex-col gap-2">
                <Label htmlFor="text">Itens do checklist</Label>
                <p id="text-hint" className="text-muted-foreground text-sm">
                    Uma linha por item, no formato código | nome, ou só o nome. O código de um item
                    existente não muda.
                </p>
                <Textarea
                    id="text"
                    name="text"
                    rows={Math.max(items.length + 2, 8)}
                    defaultValue={kept.text?.[0] ?? checklistText(items)}
                    required
                    aria-invalid={!!errors.text}
                    aria-describedby={errors.text?.[0] ? 'text-hint text-error' : 'text-hint'}
                />
                <FieldError field="text" errors={errors} />
            </div>
            <Button type="submit" disabled={pending} className="self-start">
                Salvar
            </Button>
        </form>
    );
}
