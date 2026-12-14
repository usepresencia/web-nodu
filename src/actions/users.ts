/**
 * Server Actions da administração de usuários.
 *
 * @module users
 * @author presencia.com.br
 */
'use server';

import { apiSend } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import { userSchema } from '@/lib/api/schemas/users';
import { requireRoles } from '@/lib/auth/require-roles';
import { revalidatePath } from 'next/cache';

/** Resultado de uma ação de usuários: sucesso, ou mensagem e erros por campo. */
export type UserActionState =
    { ok: true } | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

const text = (form: FormData, key: string) => {
    const value = form.get(key);
    return typeof value === 'string' ? value : '';
};

/** Pré-cadastra uma pessoa (só admin) com nome, e-mail e papéis marcados. */
export async function registerUserAction(
    _previous: UserActionState | null,
    form: FormData,
): Promise<UserActionState> {
    await requireRoles('admin');
    const body = {
        name: text(form, 'name'),
        email: text(form, 'email'),
        roles: form.getAll('roles').filter(role => typeof role === 'string'),
    };
    try {
        await apiSend('/users', userSchema, { method: 'POST', body });
    } catch (error) {
        if (error instanceof ApiError) {
            const fieldErrors =
                Object.keys(error.fieldErrors).length > 0 ? error.fieldErrors : undefined;
            return { ok: false, message: error.message, ...(fieldErrors ? { fieldErrors } : {}) };
        }
        console.error(`Falha ao cadastrar pessoa: ${(error as Error).name}`);
        return { ok: false, message: 'Não foi possível concluir esta operação.' };
    }
    revalidatePath('/config/usuarios');
    return { ok: true };
}
