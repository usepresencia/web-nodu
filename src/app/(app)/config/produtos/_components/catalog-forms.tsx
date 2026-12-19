/**
 * Cadastros do catálogo da empresa.
 * @module catalog-forms
 * @author presencia.com.br
 */
'use client';

import { createProductMethodAction, updateProductMethodAction } from '@/actions/product-methods';
import { createProductAction } from '@/actions/products';
import { Button } from '@/lib/_components/ui/button';
import { Checkbox } from '@/lib/_components/ui/checkbox';
import { Input } from '@/lib/_components/ui/input';
import { Select } from '@/lib/_components/ui/select';
import type { ProductMethod } from '@/lib/api/schemas/product-methods';
import { ActionFeedback } from '../../_components/action-feedback';
import { FormField } from '../../_components/form-field';
import { WorkspaceField } from '../../_components/workspace-field';
import { useFormAction } from '../../_hooks/use-form-action';
import { fieldAria } from '../../_utils/field-aria';
import { USAGE_LABEL } from '../../_utils/usage-label';

/** Cria ou atualiza um método, preservando seu código. */
export function ProductMethodForm({
    workspaceId,
    method,
}: {
    workspaceId: string;
    method?: ProductMethod;
}) {
    const { action, state, pending, errors, kept, checked } = useFormAction(
        method ? updateProductMethodAction.bind(null, method.code) : createProductMethodAction,
    );
    const prefix = method ? `method-${method.code}` : 'new-method';
    return (
        <form action={action} className="flex max-w-xl flex-col gap-4 rounded-lg border p-4">
            <WorkspaceField workspaceId={workspaceId} />
            <ActionFeedback state={state} />
            {method ? (
                <p>Código: {method.code}</p>
            ) : (
                <FormField id={`${prefix}-code`} field="code" label="Código" errors={errors}>
                    <Input
                        id={`${prefix}-code`}
                        name="code"
                        required
                        maxLength={40}
                        pattern="[a-z][a-z0-9_]*"
                        defaultValue={kept.code?.[0] ?? ''}
                        {...fieldAria(errors, 'code', `${prefix}-code`)}
                    />
                </FormField>
            )}
            <FormField id={`${prefix}-name`} field="name" label="Nome do método" errors={errors}>
                <Input
                    id={`${prefix}-name`}
                    name="name"
                    required
                    minLength={2}
                    maxLength={80}
                    defaultValue={kept.name?.[0] ?? method?.name ?? ''}
                    {...fieldAria(errors, 'name', `${prefix}-name`)}
                />
            </FormField>
            {method && (
                <FormField
                    id={`${prefix}-active`}
                    field="active"
                    label={USAGE_LABEL}
                    errors={errors}
                >
                    <Checkbox
                        id={`${prefix}-active`}
                        name="active"
                        defaultChecked={checked('active', method.active)}
                        {...fieldAria(errors, 'active', `${prefix}-active`)}
                    />
                </FormField>
            )}
            <Button type="submit" disabled={pending}>
                {method ? 'Salvar método' : 'Cadastrar método'}
            </Button>
        </form>
    );
}
/** Cria um produto usando somente métodos ativos cadastrados. */
export function CreateProductForm({
    workspaceId,
    methods,
}: {
    workspaceId: string;
    methods: ProductMethod[];
}) {
    const { action, state, pending, errors, kept } = useFormAction(createProductAction);
    return (
        <form action={action} className="flex max-w-xl flex-col gap-4 rounded-lg border p-4">
            <WorkspaceField workspaceId={workspaceId} />
            <ActionFeedback state={state} />
            {(['code', 'name', 'sortOrder'] as const).map(field => (
                <FormField
                    key={field}
                    id={`product-${field}`}
                    field={field}
                    label={{ code: 'Código', name: 'Nome do produto', sortOrder: 'Ordem' }[field]}
                    errors={errors}
                >
                    <Input
                        id={`product-${field}`}
                        name={field}
                        required
                        defaultValue={kept[field]?.[0] ?? (field === 'sortOrder' ? '0' : '')}
                        {...fieldAria(errors, field, `product-${field}`)}
                    />
                </FormField>
            ))}
            <FormField id="product-method" field="method" label="Método" errors={errors}>
                <Select
                    id="product-method"
                    name="method"
                    required
                    defaultValue={kept.method?.[0] ?? ''}
                    {...fieldAria(errors, 'method', 'product-method')}
                >
                    <option value="" disabled>
                        Selecione um método
                    </option>
                    {methods
                        .filter(m => m.active)
                        .map(m => (
                            <option key={m.code} value={m.code}>
                                {m.name}
                            </option>
                        ))}
                </Select>
            </FormField>
            <FormField id="product-kind" field="kind" label="Tipo" errors={errors}>
                <Select
                    id="product-kind"
                    name="kind"
                    defaultValue={kept.kind?.[0] ?? 'one_time'}
                    {...fieldAria(errors, 'kind', 'product-kind')}
                >
                    <option value="one_time">Único</option>
                    <option value="monthly">Mensal</option>
                </Select>
            </FormField>
            <Button type="submit" disabled={pending}>
                Cadastrar produto
            </Button>
        </form>
    );
}
