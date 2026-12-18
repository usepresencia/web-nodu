/**
 * Formulário da identidade da empresa: nome da agência e contato.
 *
 * @module brand-form
 * @author presencia.com.br
 */
'use client';

import { saveSettingAction } from '@/actions/settings';
import { Button } from '@/lib/_components/ui/button';
import { Input } from '@/lib/_components/ui/input';
import { Label } from '@/lib/_components/ui/label';
import type { Settings } from '@/lib/api/schemas/settings';
import { useFormAction } from '../_hooks/use-form-action';
import { FieldError } from './field-error';
import { SettingFormHeader } from './setting-form-header';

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
    const { state, action, pending, errors, kept } = useFormAction(saveSettingAction);
    const describedBy = (field: string) => (errors[field]?.[0] ? `${field}-error` : undefined);

    return (
        <form action={action} className="flex max-w-xl flex-col gap-4">
            <SettingFormHeader
                settingKey="brand"
                version={version}
                workspaceId={workspaceId}
                state={state}
            />
            <div className="flex flex-col gap-2">
                <Label htmlFor="agency">Nome da agência</Label>
                <Input
                    id="agency"
                    name="agency"
                    defaultValue={kept.agency?.[0] ?? brand.agency}
                    required
                    aria-invalid={!!errors.agency}
                    aria-describedby={describedBy('agency')}
                />
                {isDefault && (
                    <p className="text-muted-foreground text-sm">
                        O nome segue o da empresa no login central. Ao salvar, os valores ficam
                        fixos.
                    </p>
                )}
                <FieldError field="agency" errors={errors} />
            </div>
            <div className="flex flex-col gap-2">
                <Label htmlFor="contact">Contato</Label>
                <Input
                    id="contact"
                    name="contact"
                    defaultValue={kept.contact?.[0] ?? brand.contact}
                    aria-invalid={!!errors.contact}
                    aria-describedby={describedBy('contact')}
                />
                <FieldError field="contact" errors={errors} />
            </div>
            <Button type="submit" disabled={pending} className="self-start">
                Salvar
            </Button>
        </form>
    );
}
