/**
 * Linha de produto: preço em reais e "em uso", num formulário próprio.
 *
 * @module product-row
 * @author presencia.com.br
 */
'use client';

import { saveProduct } from '@/actions/products';
import { Button } from '@/lib/_components/ui/button';
import { Checkbox } from '@/lib/_components/ui/checkbox';
import { Input } from '@/lib/_components/ui/input';
import { Label } from '@/lib/_components/ui/label';
import { toRealField } from '@/lib/_utils/money';
import type { Product } from '@/lib/api/schemas/products';
import { useActionState } from 'react';
import { ActionFeedback } from '../../_components/action-feedback';
import { FieldError } from '../../_components/field-error';
import { WorkspaceField } from '../../_components/workspace-field';

/** Formulário de um produto, com o valor e a versão lidos; `workspaceId` é a empresa da sessão. */
export function ProductRow({ workspaceId, product }: { workspaceId: string; product: Product }) {
    const [state, action, pending] = useActionState(saveProduct, null);
    const errors = state?.ok === false ? (state.fieldErrors ?? {}) : {};
    const kept = state?.ok === false ? (state.values ?? {}) : {};
    const active = state?.ok === false && state.values ? 'active' in kept : product.active;
    const priceId = `price-${product.code}`;
    const activeId = `active-${product.code}`;
    const errorId = `${priceId}-error`;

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
                <div className="flex flex-col gap-2">
                    <Label htmlFor={priceId}>Preço (R$)</Label>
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
                        aria-invalid={!!errors.price}
                        aria-describedby={errors.price?.[0] ? errorId : undefined}
                    />
                    <FieldError field="price" errors={errors} id={errorId} />
                </div>
                <div className="flex items-center gap-2 pt-8">
                    <Checkbox id={activeId} name="active" defaultChecked={active} />
                    <Label htmlFor={activeId}>Em uso</Label>
                </div>
            </div>
            <Button type="submit" disabled={pending} className="self-start">
                Salvar
            </Button>
        </form>
    );
}
