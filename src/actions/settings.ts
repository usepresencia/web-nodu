/**
 * Server Action que grava a identidade, o checklist e o expediente da empresa.
 *
 * @module settings
 * @author presencia.com.br
 */
'use server';

import { WORKSPACE_FIELD } from '@/lib/_utils/workspace-field';
import {
    type ActionState,
    echo,
    failure,
    formText,
    formVersion,
    INVALID_VERSION,
    staleCompany,
} from '@/lib/actions/action-state';
import { apiSend } from '@/lib/api/client';
import { savedSettingSchema } from '@/lib/api/schemas/settings';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const AGENCY_MESSAGE = 'O nome da agência precisa ter de 2 a 60 caracteres.';
const brandSchema = z.object({
    agency: z.string().trim().min(2, AGENCY_MESSAGE).max(60, AGENCY_MESSAGE),
    contact: z.string().trim().max(60, 'O contato pode ter até 60 caracteres.'),
});

const FIELD_OF_INVALID = {
    brand: 'agency',
    publication_checklist: 'text',
    business_hours: 'end',
} as const;

const UNKNOWN_KEY: ActionState = { ok: false, message: 'Configuração desconhecida.' };

/** Corpo do `PUT` e a tela a atualizar, ou o estado de recusa quando a marca não vale. */
function payload(
    key: string,
    form: FormData,
    version: number,
): { body: unknown; refresh: () => void } | ActionState {
    if (key === 'publication_checklist') {
        return {
            body: { text: formText(form, 'text'), version },
            refresh: () => revalidatePath('/config/checklist'),
        };
    }
    if (key === 'business_hours') {
        return {
            body: {
                value: { start: formText(form, 'start'), end: formText(form, 'end') },
                version,
            },
            refresh: () => revalidatePath('/config/calendario'),
        };
    }
    if (key !== 'brand') return UNKNOWN_KEY;
    const parsed = brandSchema.safeParse({
        agency: formText(form, 'agency'),
        contact: formText(form, 'contact'),
    });
    if (!parsed.success) {
        return {
            ok: false,
            message: 'Revise as informações e tente novamente.',
            fieldErrors: z.flattenError(parsed.error).fieldErrors,
            values: echo(form),
        };
    }
    // A marca aparece na barra de todas as telas.
    return { body: { value: parsed.data, version }, refresh: () => revalidatePath('/', 'layout') };
}

/**
 * Grava `brand`, `publication_checklist` ou `business_hours` com a versão que a tela leu (só
 * proprietário). Campos: `key`, `version`, a empresa (`WORKSPACE_FIELD`) e os valores (`agency` e
 * `contact`, `text`, ou `start` e `end`).
 */
export async function saveSetting(
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await staleCompany(formText(form, WORKSPACE_FIELD));
    if (stale) return stale;
    const version = formVersion(form, 'version');
    if (version === null) return INVALID_VERSION;
    const key = formText(form, 'key');
    const request = payload(key, form, version);
    if ('ok' in request) return request;
    try {
        await apiSend(`/config/${key}`, savedSettingSchema, { method: 'PUT', body: request.body });
    } catch (error) {
        return failure(error, 'salvar configuração', form, {
            SETTING_INVALID: FIELD_OF_INVALID[key as keyof typeof FIELD_OF_INVALID],
        });
    }
    request.refresh();
    return { ok: true, message: 'Alterações salvas.' };
}
