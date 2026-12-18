/**
 * Arquivar e desarquivar um registro por id, comum às Server Actions de escrita.
 *
 * @module archive-change
 * @author presencia.com.br
 */
import { formText } from '@/lib/_utils/form-data';
import { apiSend } from '@/lib/api/client';
import { type ActionState, failure, INVALID_RECORD } from '@/lib/api/form-state';
import { requireOwnerForm } from '@/lib/auth/require-owner-form';
import { revalidatePath } from 'next/cache';
import type { z } from 'zod';

/**
 * Chama `POST <path>/<id>/<verb>` (só proprietário) e atualiza a tela. Campos do formulário: `id` e
 * a empresa (`WORKSPACE_FIELD`).
 */
export async function changeArchive(
    form: FormData,
    change: { path: string; verb: 'archive' | 'unarchive'; schema: z.ZodType; screen: string },
): Promise<ActionState> {
    const stale = await requireOwnerForm(form);
    if (stale) return stale;
    const id = formText(form, 'id');
    if (!id) return INVALID_RECORD;
    try {
        await apiSend(`${change.path}/${encodeURIComponent(id)}/${change.verb}`, change.schema, {
            method: 'POST',
        });
    } catch (error) {
        return failure(error, 'alterar arquivamento');
    }
    revalidatePath(change.screen);
    return { ok: true };
}
