/**
 * Server Action que restaura uma versão do histórico das configurações.
 *
 * @module versions
 * @author presencia.com.br
 */
'use server';

import { WORKSPACE_FIELD } from '@/lib/_utils/workspace-field';
import {
    type ActionState,
    failure,
    formText,
    formVersion,
    INVALID_VERSION,
    staleCompany,
} from '@/lib/actions/action-state';
import { apiSend } from '@/lib/api/client';
import { restoredSchema } from '@/lib/api/schemas/versions';
import { revalidatePath } from 'next/cache';

/**
 * Restaura a versão escolhida de um assunto (só proprietário). Campos: `subject`, `version` (a
 * restaurar), `current` (a versão que a tela leu) e a empresa (`WORKSPACE_FIELD`).
 */
export async function restoreVersion(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await staleCompany(formText(form, WORKSPACE_FIELD));
    if (stale) return stale;
    const subject = formText(form, 'subject');
    const version = formVersion(form, 'version');
    const current = formVersion(form, 'current');
    if (!subject || version === null || current === null) return INVALID_VERSION;
    try {
        await apiSend(
            `/config-versions/${encodeURIComponent(subject)}/${version}/restore`,
            restoredSchema,
            { method: 'POST', body: { version: current } },
        );
    } catch (error) {
        return failure(error, 'restaurar versão');
    }
    // O valor restaurado pode ser a marca, que aparece na barra de todas as telas.
    revalidatePath('/', 'layout');
    return { ok: true, message: 'Versão restaurada.' };
}
