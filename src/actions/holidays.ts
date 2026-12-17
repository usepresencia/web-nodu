/**
 * Server Actions dos feriados da empresa.
 *
 * @module holidays
 * @author presencia.com.br
 */
'use server';

import { WORKSPACE_FIELD } from '@/lib/_utils/workspace-field';
import {
    type ActionState,
    failure,
    formText,
    INVALID_RECORD,
    staleCompany,
} from '@/lib/actions/action-state';
import { changeArchive } from '@/lib/actions/archive-change';
import { apiSend } from '@/lib/api/client';
import { holidaySchema } from '@/lib/api/schemas/holidays';
import { revalidatePath } from 'next/cache';

const SCREEN = '/config/calendario';

/** Inclui um feriado da empresa (só proprietário). Campos: `date` (AAAA-MM-DD), `name` e a empresa (`WORKSPACE_FIELD`). */
export async function createHoliday(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await staleCompany(formText(form, WORKSPACE_FIELD));
    if (stale) return stale;
    try {
        await apiSend('/holidays', holidaySchema, {
            method: 'POST',
            body: { date: formText(form, 'date'), name: formText(form, 'name') },
        });
    } catch (error) {
        return failure(error, 'incluir feriado', form, { CONFLICT: 'date' });
    }
    revalidatePath(SCREEN);
    return { ok: true, message: 'Feriado incluído.' };
}

/** Renomeia um feriado da empresa (só proprietário). Campos: `id`, `name` e a empresa (`WORKSPACE_FIELD`). */
export async function renameHoliday(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await staleCompany(formText(form, WORKSPACE_FIELD));
    if (stale) return stale;
    const id = formText(form, 'id');
    if (!id) return INVALID_RECORD;
    try {
        await apiSend(`/holidays/${encodeURIComponent(id)}`, holidaySchema, {
            method: 'PATCH',
            body: { name: formText(form, 'name') },
        });
    } catch (error) {
        return failure(error, 'renomear feriado', form);
    }
    revalidatePath(SCREEN);
    return { ok: true, message: 'Alterações salvas.' };
}

/** Arquiva um feriado da empresa (só proprietário). Campos: `id` e a empresa (`WORKSPACE_FIELD`). */
export async function archiveHoliday(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    return changeArchive(form, {
        path: '/holidays',
        verb: 'archive',
        schema: holidaySchema,
        screen: SCREEN,
    });
}

/** Desarquiva um feriado da empresa (só proprietário). Campos: `id` e a empresa (`WORKSPACE_FIELD`). */
export async function unarchiveHoliday(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    return changeArchive(form, {
        path: '/holidays',
        verb: 'unarchive',
        schema: holidaySchema,
        screen: SCREEN,
    });
}
