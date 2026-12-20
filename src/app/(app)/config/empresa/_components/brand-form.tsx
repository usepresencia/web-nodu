/**
 * Formulário da identidade da empresa: nome da agência e contato.
 *
 * @module brand-form
 * @author presencia.com.br
 */
'use client';

import { FormField } from '../../_components/form-field';
import { fieldAria } from '../../_utils/field-aria';

import { saveBrandAction } from '@/actions/settings';
import { Button } from '@/lib/_components/ui/button';
import { Input } from '@/lib/_components/ui/input';
import type { Settings } from '@/lib/api/schemas/settings';
import { SettingFormHeader } from '../../_components/setting-form-header';
import { useFormAction } from '../../_hooks/use-form-action';

/**
 * Marca com a agência e o contato, preenchidos com o valor efetivo e a versão lida; `workspaceId` é
 * a empresa da sessão. Com `isDefault`, avisa que o nome segue o login central até o primeiro envio.
 */
export function BrandForm({
    workspaceId,
    brand,
    version,
    isDefault,
}: {
    workspaceId: string;
    brand: Settings['brand']['value'];
    version: number;
    isDefault: boolean;
}) {
    const { state, action, pending, errors, kept } = useFormAction(saveBrandAction);

    return (
        <form action={action} className="flex max-w-xl flex-col gap-4">
            <SettingFormHeader version={version} workspaceId={workspaceId} state={state} />
            <FormField
                id="agency"
                field="agency"
                label="Nome da agência"
                errors={errors}
                className="flex flex-col gap-2"
            >
                <Input
                    id="agency"
                    name="agency"
                    defaultValue={kept.agency?.[0] ?? brand.agency}
                    required
                    {...fieldAria(errors, 'agency', 'agency', isDefault)}
                />
                {isDefault && (
                    <p id="agency-hint" className="text-muted-foreground text-sm">
                        O nome segue o da empresa no login central. Ao salvar, os valores ficam
                        fixos.
                    </p>
                )}
            </FormField>
            <FormField
                id="contact"
                field="contact"
                label="Contato"
                errors={errors}
                className="flex flex-col gap-2"
            >
                <Input
                    id="contact"
                    name="contact"
                    defaultValue={kept.contact?.[0] ?? brand.contact}
                    {...fieldAria(errors, 'contact', 'contact')}
                />
            </FormField>
            <Button type="submit" disabled={pending} className="self-start">
                Salvar
            </Button>
        </form>
    );
}
