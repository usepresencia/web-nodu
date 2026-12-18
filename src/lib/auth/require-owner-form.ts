/**
 * Utilitários compartilhados de require-owner-form.
 *
 * @module require-owner-form
 * @author presencia.com.br
 */
import { formText } from '@/lib/_utils/form-data';
import { WORKSPACE_FIELD } from '@/lib/_utils/workspace-field';
import type { ActionState } from '@/lib/api/form-state';
import { requireRoles } from './require-roles';
/** Exige proprietário e confere a empresa enviada no formulário. */
export async function requireOwnerForm(form: FormData): Promise<ActionState | null> {
    const me = await requireRoles('owner');
    return formText(form, WORKSPACE_FIELD) === me.workspace.id
        ? null
        : { ok: false, message: 'A empresa mudou. Recarregue a página.' };
}
