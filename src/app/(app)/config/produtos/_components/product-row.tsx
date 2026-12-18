/**
 * Linha de produto: preço em reais e "em uso", num formulário próprio.
 *
 * @module product-row
 * @author presencia.com.br
 */
'use client';

import { saveProductAction } from '@/actions/products';
import { Button } from '@/lib/_components/ui/button';
import { Checkbox } from '@/lib/_components/ui/checkbox';
import { Input } from '@/lib/_components/ui/input';
import { Label } from '@/lib/_components/ui/label';
import { toRealField } from '@/lib/_utils/money';
import type { Product } from '@/lib/api/schemas/products';
import { ActionFeedback } from '../../_components/action-feedback';
import { FormField } from '../../_components/form-field';
import { WorkspaceField } from '../../_components/workspace-field';
import { useFormAction } from '../../_hooks/use-form-action';
import { fieldAria } from '../../_utils/field-aria';
import { USAGE_LABEL } from '../../_utils/usage-label';

/** Formulário de um produto, com o valor e a versão lidos; `workspaceId` é a empresa da sessão. */
export function ProductRow({ workspaceId, product }: { workspaceId: string; product: Product }) {
    const { state, action, pending, errors, kept, checked } = useFormAction(saveProductAction);
    const priceId = `price-${product.code}`;
    const activeId = `active-${product.code}`;

    return (
        <form action={action} className="bg-card flex flex-col gap-4 rounded-lg border p-4">
            <input type="hidden" name="code" value={product.code} />
            <input type="hidden" name="version" value={product.version} />
            <WorkspaceField workspaceId={workspaceId} />
            <div>
                <h3 className="font-semibold">{product.name}</h3>
                <p className="text-muted-foreground text-sm">
                    {product.kind === 'monthly' ? 'Mensal' : 'Pagamento único'}
                </p>
            </div>
            <ActionFeedback state={state} />
            <div className="flex flex-wrap items-start gap-4">
                <FormField id={priceId} label="Preço (R$)" field="price" errors={errors}>
                    <Input
                        key={product.version}
                        id={priceId}
                        name="price"
                        inputMode="decimal"
                        placeholder="Sem preço"
                        defaultValue={
                            kept.price?.[0] ??
                            (product.priceCents === null ? '' : toRealField(product.priceCents))
                        }
                        {...fieldAria(errors, 'price', priceId)}
                    />
                </FormField>
                <div className="flex items-center gap-2 pt-8">
                    <Checkbox
                        id={activeId}
                        name="active"
                        defaultChecked={checked('active', product.active)}
                    />
                    <Label htmlFor={activeId}>{USAGE_LABEL}</Label>
                </div>
            </div>
            <Button type="submit" disabled={pending} className="self-start">
                Salvar
            </Button>
        </form>
    );
}
