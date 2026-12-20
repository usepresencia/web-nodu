/**
 * Contratos dos cadastros de produtos da empresa.
 * @module product-methods
 * @author presencia.com.br
 */
'use server';
import { formText } from '@/lib/_utils/form-data';
import { CONFIG_ROUTES } from '@/lib/_utils/navigation/config-routes';
import { apiSend } from '@/lib/api/client';
import { failure, invalidForm, type ActionState } from '@/lib/api/form-state';
import {
    catalogCodeSchema,
    catalogNameSchema,
    productMethodSchema,
} from '@/lib/api/schemas/product-methods';
import { requireOwnerForm } from '@/lib/auth/require-owner-form';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
const createSchema = z.object({ code: catalogCodeSchema, name: catalogNameSchema });
/** Cadastra um método da empresa. */
export async function createProductMethodAction(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await requireOwnerForm(form);
    if (stale) return stale;
    const parsed = createSchema.safeParse({
        code: formText(form, 'code'),
        name: formText(form, 'name'),
    });
    if (!parsed.success) return invalidForm(form, z.flattenError(parsed.error).fieldErrors);
    try {
        await apiSend('/product-methods', productMethodSchema, {
            method: 'POST',
            body: parsed.data,
        });
    } catch (error) {
        return failure(error, 'criar método', form, {
            CONFLICT: 'code',
            VALIDATION_ERROR: 'code',
            VALUE_INVALID: 'name',
        });
    }
    revalidatePath(CONFIG_ROUTES.products);
    return { ok: true, message: 'Método cadastrado.' };
}
/** Atualiza o nome e a situação do método com código imutável. */
export async function updateProductMethodAction(
    code: string,
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await requireOwnerForm(form);
    if (stale) return stale;
    const parsed = createSchema.safeParse({ code, name: formText(form, 'name') });
    if (!parsed.success) return invalidForm(form, z.flattenError(parsed.error).fieldErrors);
    try {
        await apiSend(
            `/product-methods/${encodeURIComponent(parsed.data.code)}`,
            productMethodSchema,
            { method: 'PATCH', body: { name: parsed.data.name, active: form.has('active') } },
        );
    } catch (error) {
        return failure(error, 'salvar método', form, {
            VALIDATION_ERROR: 'name',
            VALUE_INVALID: 'name',
        });
    }
    revalidatePath(CONFIG_ROUTES.products);
    return { ok: true, message: 'Alterações salvas.' };
}
