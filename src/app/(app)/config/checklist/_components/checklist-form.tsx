/**
 * Formulário do checklist de publicação: um item por linha, no formato `código | nome`.
 *
 * @module checklist-form
 * @author presencia.com.br
 */
'use client';

import { FormField } from '../../_components/form-field';
import { fieldAria } from '../../_utils/field-aria';

import { saveChecklistAction } from '@/actions/settings';
import { Button } from '@/lib/_components/ui/button';
import { Textarea } from '@/lib/_components/ui/textarea';
import type { Settings } from '@/lib/api/schemas/settings';
import { SettingFormHeader } from '../../_components/setting-form-header';
import { useFormAction } from '../../_hooks/use-form-action';
import { checklistText } from '../_utils/checklist-text';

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
    const { state, action, pending, errors, kept } = useFormAction(saveChecklistAction);

    return (
        <form action={action} className="flex max-w-xl flex-col gap-4">
            <SettingFormHeader version={version} workspaceId={workspaceId} state={state} />
            <FormField
                id="text"
                field="text"
                label="Itens do checklist"
                errors={errors}
                className="flex flex-col gap-2"
            >
                <p id="text-hint" className="text-muted-foreground text-sm">
                    Uma linha por item, no formato código | nome, ou só o nome. O código de um item
                    existente não muda.
                </p>
                <Textarea
                    id="text"
                    name="text"
                    rows={Math.max(items.length + 2, 8)}
                    defaultValue={kept.text?.[0] ?? checklistText(items)}
                    {...fieldAria(errors, 'text', 'text', true)}
                />
            </FormField>
            <Button type="submit" disabled={pending} className="self-start">
                Salvar
            </Button>
        </form>
    );
}
