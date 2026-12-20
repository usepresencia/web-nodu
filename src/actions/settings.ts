/**
 * Server Action que grava a identidade, o checklist e o expediente da empresa.
 *
 * @module settings
 * @author presencia.com.br
 */
'use server';
import { CONFIG_ROUTES } from '@/lib/_utils/navigation/config-routes';
import { ApiError } from '@/lib/api/errors';
import { invalidForm } from '@/lib/api/form-state';

import { formText, formVersion } from '@/lib/_utils/form-data';
import { apiSend } from '@/lib/api/client';
import { type ActionState, failure, INVALID_VERSION } from '@/lib/api/form-state';
import { savedSettingSchema } from '@/lib/api/schemas/settings';
import { requireOwnerForm } from '@/lib/auth/require-owner-form';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const AGENCY_MESSAGE = 'O nome da agência precisa ter de 2 a 60 caracteres.';
const brandSchema = z.object({
    agency: z.string().trim().min(2, AGENCY_MESSAGE).max(60, AGENCY_MESSAGE),
    contact: z.string().trim().max(60, 'O contato pode ter até 60 caracteres.'),
});

async function putSetting(
    key: string,
    body: unknown,
    form: FormData,
    screen: string,
    invalidField: string,
): Promise<ActionState> {
    try {
        await apiSend(`/config/${key}`, savedSettingSchema, { method: 'PUT', body });
    } catch (error) {
        const contextualError =
            error instanceof ApiError && error.fieldErrors.value
                ? new ApiError(error.status, error.code, error.message, {
                      ...Object.fromEntries(
                          Object.entries(error.fieldErrors).filter(([field]) => field !== 'value'),
                      ),
                      [invalidField]: error.fieldErrors.value,
                  })
                : error;
        return failure(contextualError, 'salvar configuração', form, {
            VALIDATION_ERROR: invalidField,
            VALUE_INVALID: invalidField,
        });
    }
    revalidatePath(screen);
    return { ok: true, message: 'Alterações salvas.' };
}

/** Grava a identidade da empresa. */
export async function saveBrandAction(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await requireOwnerForm(form);
    if (stale) return stale;
    const version = formVersion(form, 'version');
    if (version === null) return INVALID_VERSION;
    const parsed = brandSchema.safeParse({
        agency: formText(form, 'agency'),
        contact: formText(form, 'contact'),
    });
    if (!parsed.success) return invalidForm(form, z.flattenError(parsed.error).fieldErrors);
    return putSetting(
        'brand',
        { value: parsed.data, version },
        form,
        CONFIG_ROUTES.company,
        'agency',
    );
}
/** Grava os itens do checklist, inclusive vazio. */
export async function saveChecklistAction(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await requireOwnerForm(form);
    if (stale) return stale;
    const version = formVersion(form, 'version');
    if (version === null) return INVALID_VERSION;
    return putSetting(
        'publication_checklist',
        { text: formText(form, 'text'), version },
        form,
        CONFIG_ROUTES.checklist,
        'text',
    );
}
/** Grava o expediente da empresa. */
export async function saveBusinessHoursAction(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await requireOwnerForm(form);
    if (stale) return stale;
    const version = formVersion(form, 'version');
    if (version === null) return INVALID_VERSION;
    return putSetting(
        'business_hours',
        { value: { start: formText(form, 'start'), end: formText(form, 'end') }, version },
        form,
        CONFIG_ROUTES.calendar,
        'end',
    );
}
