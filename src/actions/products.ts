/**
 * Server Action que grava o preço e o "em uso" de um produto.
 *
 * @module products
 * @author presencia.com.br
 */
'use server';
import { CONFIG_ROUTES } from '@/lib/_utils/navigation/config-routes';
import { invalidForm } from '@/lib/api/form-state';
import { catalogCodeSchema, catalogNameSchema } from '@/lib/api/schemas/product-methods';
import { z } from 'zod';

import { formText, formVersion } from '@/lib/_utils/form-data';
import { toCents } from '@/lib/_utils/money';
import { apiSend } from '@/lib/api/client';
import { type ActionState, failure, INVALID_VERSION } from '@/lib/api/form-state';
import { savedProductSchema } from '@/lib/api/schemas/products';
import { requireOwnerForm } from '@/lib/auth/require-owner-form';
import { revalidatePath } from 'next/cache';

const createProductSchema = z.object({
    code: catalogCodeSchema,
    name: catalogNameSchema,
    method: catalogCodeSchema,
    kind: z.enum(['one_time', 'monthly'], { error: 'Selecione um tipo válido.' }),
    sortOrder: z
        .string()
        .regex(/^\d+$/, 'Informe um inteiro.')
        .transform(Number)
        .pipe(
            z
                .number()
                .int('Informe um inteiro.')
                .min(0, 'A ordem deve ser de 0 a 2147483647.')
                .max(2147483647, 'A ordem deve ser de 0 a 2147483647.'),
        ),
});

/**
 * Grava o preço e o "em uso" de um produto com a versão que a tela leu (só proprietário). Campos:
 * `code`, `version`, `price` (texto em reais, vazio = sem preço), `active` (caixa marcada) e a
 * empresa (`WORKSPACE_FIELD`).
 */
export async function saveProductAction(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await requireOwnerForm(form);
    if (stale) return stale;
    const version = formVersion(form, 'version');
    const code = formText(form, 'code');
    if (version === null || !code) return INVALID_VERSION;
    const price = toCents(formText(form, 'price'));
    if (!price.ok) {
        return invalidForm(form, { price: [price.message] });
    }
    try {
        await apiSend(`/products/${encodeURIComponent(code)}`, savedProductSchema, {
            method: 'PATCH',
            body: { priceCents: price.cents, active: form.has('active'), version },
        });
    } catch (error) {
        return failure(error, 'salvar produto', form, { VALIDATION_ERROR: 'price' });
    }
    revalidatePath(CONFIG_ROUTES.products);
    return { ok: true, message: 'Alterações salvas.' };
}

/** Cria os metadados imutáveis de um produto do catálogo. */
export async function createProductAction(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await requireOwnerForm(form);
    if (stale) return stale;
    const parsed = createProductSchema.safeParse(
        Object.fromEntries(
            ['code', 'name', 'method', 'kind', 'sortOrder'].map(key => [key, formText(form, key)]),
        ),
    );
    if (!parsed.success) return invalidForm(form, z.flattenError(parsed.error).fieldErrors);
    try {
        await apiSend('/products', savedProductSchema, { method: 'POST', body: parsed.data });
    } catch (error) {
        return failure(error, 'criar produto', form, {
            VALUE_INVALID: 'method',
            VALIDATION_ERROR: 'code',
            CONFLICT: 'code',
        });
    }
    revalidatePath(CONFIG_ROUTES.products);
    return { ok: true, message: 'Produto cadastrado.' };
}
