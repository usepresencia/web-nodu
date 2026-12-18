/**
 * Server Action que grava o preço e o "em uso" de um produto.
 *
 * @module products
 * @author presencia.com.br
 */
'use server';
import { CONFIG_ROUTES } from '@/lib/_utils/navigation/config-routes';
import { invalidForm } from '@/lib/api/form-state';

import { formText, formVersion } from '@/lib/_utils/form-data';
import { toCents } from '@/lib/_utils/money';
import { apiSend } from '@/lib/api/client';
import { type ActionState, failure, INVALID_VERSION } from '@/lib/api/form-state';
import { savedProductSchema } from '@/lib/api/schemas/products';
import { requireOwnerForm } from '@/lib/auth/require-owner-form';
import { revalidatePath } from 'next/cache';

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
