/**
 * Server Action que grava o preço e o "em uso" de um produto.
 *
 * @module products
 * @author presencia.com.br
 */
'use server';

import { toCents } from '@/lib/_utils/money';
import { WORKSPACE_FIELD } from '@/lib/_utils/workspace-field';
import {
    type ActionState,
    echo,
    failure,
    formText,
    formVersion,
    INVALID_VERSION,
    staleCompany,
} from '@/lib/actions/action-state';
import { apiSend } from '@/lib/api/client';
import { savedProductSchema } from '@/lib/api/schemas/products';
import { revalidatePath } from 'next/cache';

/**
 * Grava o preço e o "em uso" de um produto com a versão que a tela leu (só proprietário). Campos:
 * `code`, `version`, `price` (texto em reais, vazio = sem preço), `active` (caixa marcada) e a
 * empresa (`WORKSPACE_FIELD`).
 */
export async function saveProduct(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await staleCompany(formText(form, WORKSPACE_FIELD));
    if (stale) return stale;
    const version = formVersion(form, 'version');
    const code = formText(form, 'code');
    if (version === null || !code) return INVALID_VERSION;
    const price = toCents(formText(form, 'price'));
    if (!price.ok) {
        return {
            ok: false,
            message: 'Revise as informações e tente novamente.',
            fieldErrors: { price: [price.message] },
            values: echo(form),
        };
    }
    try {
        await apiSend(`/products/${encodeURIComponent(code)}`, savedProductSchema, {
            method: 'PATCH',
            body: { priceCents: price.cents, active: form.has('active'), version },
        });
    } catch (error) {
        return failure(error, 'salvar produto', form, { VALIDATION_ERROR: 'price' });
    }
    revalidatePath('/config/produtos');
    return { ok: true, message: 'Alterações salvas.' };
}
