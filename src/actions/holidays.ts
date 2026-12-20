/**
 * Server Actions dos feriados da empresa.
 *
 * @module holidays
 * @author presencia.com.br
 */
'use server';
import { CONFIG_ROUTES } from '@/lib/_utils/navigation/config-routes';

import { formText } from '@/lib/_utils/form-data';
import { changeArchive } from '@/lib/api/archive-change';
import { apiSend } from '@/lib/api/client';
import { type ActionState, failure, INVALID_RECORD } from '@/lib/api/form-state';
import { holidaySchema } from '@/lib/api/schemas/holidays';
import { requireOwnerForm } from '@/lib/auth/require-owner-form';
import { revalidatePath } from 'next/cache';

const SCREEN = CONFIG_ROUTES.calendar;

/** Inclui um feriado da empresa (só proprietário). Campos: `date` (AAAA-MM-DD), `name` e a empresa (`WORKSPACE_FIELD`). */
export async function createHolidayAction(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await requireOwnerForm(form);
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
export async function renameHolidayAction(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await requireOwnerForm(form);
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
export async function archiveHolidayAction(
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
export async function unarchiveHolidayAction(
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
