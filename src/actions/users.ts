/**
 * Server Actions da administração de usuários.
 *
 * @module users
 * @author presencia.com.br
 */
'use server';

import { isUuid } from '@/lib/_utils/is-uuid';
import { apiSend } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import { userSchema } from '@/lib/api/schemas/users';
import { requireRoles } from '@/lib/auth/require-roles';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

/** Resultado de uma ação de usuários: sucesso, ou mensagem e erros por campo. */
export type UserActionState =
    | { ok: true }
    | {
          ok: false;
          message: string;
          fieldErrors?: Record<string, string[]>;
          /** O que foi enviado (campo a campo), para o formulário manter as marcações. */
          values?: Record<string, string[]>;
      };

const text = (form: FormData, key: string) => {
    const value = form.get(key);
    return typeof value === 'string' ? value : '';
};

/** Os valores de texto enviados, por campo; ficam no estado de erro para o formulário não perdê-los. */
function echo(form: FormData): Record<string, string[]> {
    const values: Record<string, string[]> = {};
    for (const [key, value] of form.entries()) {
        if (typeof value === 'string') (values[key] ??= []).push(value);
    }
    return values;
}

/** Converte uma falha da API em estado da ação; erro inesperado vira mensagem genérica. */
function failure(error: unknown, context: string, form?: FormData): UserActionState {
    const values = form ? { values: echo(form) } : {};
    if (error instanceof ApiError) {
        const fieldErrors =
            Object.keys(error.fieldErrors).length > 0 ? error.fieldErrors : undefined;
        return {
            ok: false,
            message: error.message,
            ...(fieldErrors ? { fieldErrors } : {}),
            ...values,
        };
    }
    console.error(`Falha ao ${context}: ${(error as Error).name}`);
    return { ok: false, message: 'Não foi possível concluir esta operação.', ...values };
}

const NOT_FOUND: UserActionState = { ok: false, message: 'Pessoa não encontrada.' };
const LIST_PATH = '/config/usuarios';
const ARCHIVED_PATH = '/config/usuarios/arquivadas';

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
        return failure(error, 'cadastrar pessoa', form);
    }
    revalidatePath(LIST_PATH);
    return { ok: true };
}

/** Salva papéis, situação (caixa Ativa) e telas ocultas de uma pessoa (só admin). */
export async function updateUserAccessAction(
    id: string,
    _previous: UserActionState | null,
    form: FormData,
): Promise<UserActionState> {
    await requireRoles('admin');
    if (!isUuid(id)) return NOT_FOUND;
    const body = {
        roles: form.getAll('roles').filter(role => typeof role === 'string'),
        active: form.has('active'),
        hiddenScreens: form.getAll('hiddenScreens').filter(screen => typeof screen === 'string'),
    };
    try {
        await apiSend(`/users/${encodeURIComponent(id)}`, userSchema, { method: 'PATCH', body });
    } catch (error) {
        return failure(error, 'salvar acessos', form);
    }
    revalidatePath(LIST_PATH);
    return { ok: true };
}

/** Arquiva uma pessoa (só admin) e volta para a lista da equipe. */
export async function archiveUserAction(
    id: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- assinatura do useActionState
    _previous: UserActionState | null,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- assinatura do useActionState
    _form: FormData,
): Promise<UserActionState> {
    await requireRoles('admin');
    if (!isUuid(id)) return NOT_FOUND;
    try {
        await apiSend(`/users/${encodeURIComponent(id)}/archive`, userSchema, { method: 'POST' });
    } catch (error) {
        return failure(error, 'arquivar pessoa');
    }
    revalidatePath(LIST_PATH);
    revalidatePath(ARCHIVED_PATH);
    redirect(LIST_PATH);
}

/** Restaura uma pessoa arquivada (só admin). */
export async function restoreUserAction(
    id: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- assinatura do useActionState
    _previous: UserActionState | null,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- assinatura do useActionState
    _form: FormData,
): Promise<UserActionState> {
    await requireRoles('admin');
    if (!isUuid(id)) return NOT_FOUND;
    try {
        await apiSend(`/users/${encodeURIComponent(id)}/restore`, userSchema, { method: 'POST' });
    } catch (error) {
        return failure(error, 'restaurar pessoa');
    }
    revalidatePath(LIST_PATH);
    revalidatePath(ARCHIVED_PATH);
    return { ok: true };
}
