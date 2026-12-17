/**
 * Server Actions das regras de prazo da empresa.
 *
 * @module deadline-rules
 * @author presencia.com.br
 */
'use server';

import { WORKSPACE_FIELD } from '@/lib/_utils/workspace-field';
import {
    type ActionState,
    failure,
    formText,
    formVersion,
    INVALID_RECORD,
    INVALID_VERSION,
    staleCompany,
} from '@/lib/actions/action-state';
import { changeArchive } from '@/lib/actions/archive-change';
import { apiSend } from '@/lib/api/client';
import { deadlineRuleSchema } from '@/lib/api/schemas/deadline-rules';
import { revalidatePath } from 'next/cache';

const SCREEN = '/config/calendario';

/** Campos editáveis da regra: o prazo vai como número, e a API recusa o que não for inteiro de 1 a 999. */
function ruleFields(form: FormData) {
    return {
        name: formText(form, 'name'),
        offset: Number(formText(form, 'offset').trim()),
        unit: formText(form, 'unit'),
        role: formText(form, 'role'),
    };
}

/**
 * Cadastra uma regra de prazo (só proprietário). Campos: `event`, `name`, `offset`, `unit`, `role`
 * e a empresa (`WORKSPACE_FIELD`).
 */
export async function createDeadlineRule(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await staleCompany(formText(form, WORKSPACE_FIELD));
    if (stale) return stale;
    try {
        await apiSend('/deadline-rules', deadlineRuleSchema, {
            method: 'POST',
            body: { event: formText(form, 'event'), ...ruleFields(form) },
        });
    } catch (error) {
        return failure(error, 'cadastrar regra de prazo', form, { SETTING_INVALID: 'unit' });
    }
    revalidatePath(SCREEN);
    return { ok: true, message: 'Regra cadastrada.' };
}

/**
 * Grava a regra com a versão que a tela leu (só proprietário). Campos: `id`, `version`, `name`,
 * `offset`, `unit`, `role`, `active` (caixa marcada) e a empresa (`WORKSPACE_FIELD`).
 */
export async function updateDeadlineRule(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await staleCompany(formText(form, WORKSPACE_FIELD));
    if (stale) return stale;
    const id = formText(form, 'id');
    if (!id) return INVALID_RECORD;
    const version = formVersion(form, 'version');
    if (version === null) return INVALID_VERSION;
    try {
        await apiSend(`/deadline-rules/${encodeURIComponent(id)}`, deadlineRuleSchema, {
            method: 'PATCH',
            body: { ...ruleFields(form), active: form.has('active'), version },
        });
    } catch (error) {
        return failure(error, 'salvar regra de prazo', form, { SETTING_INVALID: 'unit' });
    }
    revalidatePath(SCREEN);
    return { ok: true, message: 'Alterações salvas.' };
}

/** Arquiva uma regra de prazo (só proprietário). Campos: `id` e a empresa (`WORKSPACE_FIELD`). */
export async function archiveDeadlineRule(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    return changeArchive(form, {
        path: '/deadline-rules',
        verb: 'archive',
        schema: deadlineRuleSchema,
        screen: SCREEN,
    });
}

/** Desarquiva uma regra de prazo (só proprietário). Campos: `id` e a empresa (`WORKSPACE_FIELD`). */
export async function unarchiveDeadlineRule(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    return changeArchive(form, {
        path: '/deadline-rules',
        verb: 'unarchive',
        schema: deadlineRuleSchema,
        screen: SCREEN,
    });
}
