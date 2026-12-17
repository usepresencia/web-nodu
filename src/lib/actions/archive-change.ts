/**
 * Arquivar e desarquivar um registro por id, comum às Server Actions de escrita.
 *
 * @module archive-change
 * @author presencia.com.br
 */
import { WORKSPACE_FIELD } from '@/lib/_utils/workspace-field';
import { apiSend } from '@/lib/api/client';
import { revalidatePath } from 'next/cache';
import type { z } from 'zod';
import { type ActionState, failure, formText, INVALID_RECORD, staleCompany } from './action-state';

/**
 * Chama `POST <path>/<id>/<verb>` (só proprietário) e atualiza a tela. Campos do formulário: `id` e
 * a empresa (`WORKSPACE_FIELD`).
 */
export async function changeArchive(
    form: FormData,
    change: { path: string; verb: 'archive' | 'unarchive'; schema: z.ZodType; screen: string },
): Promise<ActionState> {
    const stale = await staleCompany(formText(form, WORKSPACE_FIELD));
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
