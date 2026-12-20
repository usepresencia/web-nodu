/**
 * Server Action que restaura uma versão do histórico das configurações.
 *
 * @module versions
 * @author presencia.com.br
 */
'use server';

import { formText, formVersion } from '@/lib/_utils/form-data';
import { apiSend } from '@/lib/api/client';
import { type ActionState, failure, INVALID_VERSION } from '@/lib/api/form-state';
import { restoredSchema } from '@/lib/api/schemas/versions';
import { requireOwnerForm } from '@/lib/auth/require-owner-form';
import { revalidatePath } from 'next/cache';

/**
 * Restaura a versão escolhida de um assunto (só proprietário). Campos: `subject`, `version` (a
 * restaurar), `current` (a versão que a tela leu) e a empresa (`WORKSPACE_FIELD`).
 */
export async function restoreVersionAction(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await requireOwnerForm(form);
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
        return failure(error, 'restaurar versão', undefined, {
            VALIDATION_ERROR: 'version',
            VALUE_INVALID:
                subject === 'config:publication_checklist'
                    ? 'text'
                    : subject === 'config:brand'
                      ? 'agency'
                      : subject === 'config:business_hours'
                        ? 'end'
                        : 'version',
        });
    }
    revalidatePath('/config', 'layout');
    return { ok: true, message: 'Versão restaurada.' };
}
