/**
 * Server Actions da administração de usuários.
 *
 * @module users
 * @author presencia.com.br
 */
'use server';

import { isUuid } from '@/lib/_utils/is-uuid';
import { productRole } from '@/lib/_utils/product-role';
import { apiSend } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import { type Role, roleSchema } from '@/lib/api/schemas/me';
import { userSchema } from '@/lib/api/schemas/users';
import { accessManagement, type MemberChange } from '@/lib/auth/access-management';
import { accessToken } from '@/lib/auth/current-session';
import { requireRoles } from '@/lib/auth/require-roles';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

/** Resultado de uma ação de usuários: sucesso, ou mensagem e erros por campo. */
export type UserActionState =
    | { ok: true; message?: string }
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
    // Resposta fora do contrato traz o caminho da API na mensagem: não vai para a tela.
    if (error instanceof ApiError && error.code !== 'INVALID_RESPONSE') {
        // O domínio não manda `errors` neste caso; o nome inválido é mostrado junto do campo.
        const fieldErrors =
            error.code === 'PROFILE_NAME_INVALID'
                ? { name: [error.message] }
                : Object.keys(error.fieldErrors).length > 0
                  ? error.fieldErrors
                  : undefined;
        return {
            ok: false,
            message: error.message,
            ...(fieldErrors ? { fieldErrors } : {}),
            ...values,
        };
    }
    console.error(`Falha ao ${context}: ${error instanceof Error ? error.name : typeof error}`);
    return { ok: false, message: 'Não foi possível concluir esta operação.', ...values };
}

const NOT_FOUND: UserActionState = { ok: false, message: 'Pessoa não encontrada.' };
const LIST_PATH = '/config/usuarios';
const ARCHIVED_PATH = '/config/usuarios/arquivadas';

const INVITATION_NOT_FOUND: UserActionState = { ok: false, message: 'Convite não encontrado.' };

const inviteSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, 'O nome precisa ter de 2 a 80 caracteres.')
        .max(80, 'O nome precisa ter de 2 a 80 caracteres.'),
    email: z.string().trim().toLowerCase().pipe(z.email('Informe um e-mail válido.')),
    role: z.enum(roleSchema.options, { error: 'Escolha o papel da pessoa.' }),
});

/** Convida uma pessoa pelo login central (só proprietário); a NODU cria o perfil quando ela entrar. */
export async function inviteUserAction(
    _previous: UserActionState | null,
    form: FormData,
): Promise<UserActionState> {
    await requireRoles('owner');
    const parsed = inviteSchema.safeParse({
        name: text(form, 'name'),
        email: text(form, 'email'),
        role: text(form, 'role'),
    });
    if (!parsed.success) {
        return {
            ok: false,
            message: 'Revise as informações e tente novamente.',
            fieldErrors: z.flattenError(parsed.error).fieldErrors,
            values: echo(form),
        };
    }
    let emailSent: boolean;
    try {
        ({ emailSent } = await accessManagement(await accessToken()).invite(parsed.data));
    } catch (error) {
        return failure(error, 'convidar pessoa', form);
    }
    revalidatePath(LIST_PATH);
    return {
        ok: true,
        message: emailSent
            ? 'Convite enviado.'
            : 'Convite criado, mas o e-mail não saiu. Use Reenviar nos convites pendentes.',
    };
}

/** Os papéis marcados no formulário que a NODU conhece. */
function markedRoles(form: FormData): Role[] {
    return form.getAll('roles').flatMap(role => {
        const parsed = roleSchema.safeParse(role);
        return parsed.success ? [parsed.data] : [];
    });
}

/** Muda o vínculo da pessoa no login central; sem login (`identityId` nulo) não há o que mudar. */
async function changeAccess(identityId: string | null, change: MemberChange): Promise<void> {
    if (identityId === null) return;
    await accessManagement(await accessToken()).changeMember(identityId, change);
}

/**
 * Falha da api-nodu depois de o auth aceitar: o login central já mudou, então a mensagem diz isso
 * em vez de sugerir que nada aconteceu. Sem login no auth, a falha segue como veio.
 */
function afterAuth(
    state: UserActionState,
    identityId: string | null,
    message: string,
): UserActionState {
    return identityId === null || state.ok ? state : { ...state, message };
}

const validIds = (id: string, identityId: string | null) =>
    isUuid(id) && (identityId === null || isUuid(identityId));

/** Salva papéis, situação (caixa Ativa) e telas ocultas de uma pessoa (só proprietário). */
export async function updateUserAccessAction(
    id: string,
    identityId: string | null,
    _previous: UserActionState | null,
    form: FormData,
): Promise<UserActionState> {
    await requireRoles('owner');
    if (!validIds(id, identityId)) return NOT_FOUND;
    const body = {
        roles: form.getAll('roles').filter(role => typeof role === 'string'),
        active: form.has('active'),
        hiddenScreens: form.getAll('hiddenScreens').filter(screen => typeof screen === 'string'),
    };
    const role = productRole(markedRoles(form));
    try {
        // O auth decide primeiro (último proprietário, o próprio acesso); só então a NODU grava.
        await changeAccess(identityId, {
            ...(role ? { role } : {}),
            status: body.active ? 'active' : 'disabled',
        });
    } catch (error) {
        return failure(error, 'salvar acessos', form);
    }
    try {
        await apiSend(`/users/${encodeURIComponent(id)}`, userSchema, { method: 'PATCH', body });
    } catch (error) {
        return afterAuth(
            failure(error, 'salvar acessos', form),
            identityId,
            'O acesso foi alterado no login central, mas a NODU não salvou os papéis e as telas ocultas. Salve de novo.',
        );
    }
    revalidatePath(LIST_PATH);
    return { ok: true };
}

/** Arquiva uma pessoa (só proprietário): desativa no login central e arquiva na NODU. */
export async function archiveUserAction(
    id: string,
    identityId: string | null,
): Promise<UserActionState> {
    await requireRoles('owner');
    if (!validIds(id, identityId)) return NOT_FOUND;
    try {
        await changeAccess(identityId, { status: 'disabled' });
    } catch (error) {
        return failure(error, 'arquivar pessoa');
    }
    try {
        await apiSend(`/users/${encodeURIComponent(id)}/archive`, userSchema, { method: 'POST' });
    } catch (error) {
        return afterAuth(
            failure(error, 'arquivar pessoa'),
            identityId,
            'O acesso foi desativado no login central, mas a NODU não arquivou a pessoa. Tente arquivar de novo.',
        );
    }
    revalidatePath(LIST_PATH);
    revalidatePath(ARCHIVED_PATH);
    redirect(LIST_PATH);
}

/** Restaura uma pessoa arquivada (só proprietário): reativa no login central e restaura na NODU. */
export async function restoreUserAction(
    id: string,
    identityId: string | null,
): Promise<UserActionState> {
    await requireRoles('owner');
    if (!validIds(id, identityId)) return NOT_FOUND;
    try {
        await changeAccess(identityId, { status: 'active' });
    } catch (error) {
        return failure(error, 'restaurar pessoa');
    }
    try {
        await apiSend(`/users/${encodeURIComponent(id)}/restore`, userSchema, { method: 'POST' });
    } catch (error) {
        return afterAuth(
            failure(error, 'restaurar pessoa'),
            identityId,
            'O acesso foi reativado no login central, mas a NODU não restaurou a pessoa. Tente restaurar de novo.',
        );
    }
    revalidatePath(LIST_PATH);
    revalidatePath(ARCHIVED_PATH);
    redirect(`${LIST_PATH}?restaurada=1`);
}

/** Reenvia um convite pendente (só proprietário); o auth recusa antes de um minuto. */
export async function resendInvitationAction(id: string): Promise<UserActionState> {
    await requireRoles('owner');
    if (!isUuid(id)) return INVITATION_NOT_FOUND;
    let emailSent: boolean;
    try {
        ({ emailSent } = await accessManagement(await accessToken()).resend(id));
    } catch (error) {
        return failure(error, 'reenviar convite');
    }
    revalidatePath(LIST_PATH);
    return emailSent
        ? { ok: true, message: 'Convite reenviado.' }
        : {
              ok: false,
              message: 'O convite foi renovado, mas o e-mail não saiu. Tente de novo mais tarde.',
          };
}

/** Cancela um convite pendente (só proprietário). */
export async function cancelInvitationAction(id: string): Promise<UserActionState> {
    await requireRoles('owner');
    if (!isUuid(id)) return INVITATION_NOT_FOUND;
    try {
        await accessManagement(await accessToken()).cancel(id);
    } catch (error) {
        return failure(error, 'cancelar convite');
    }
    revalidatePath(LIST_PATH);
    return { ok: true, message: 'Convite cancelado.' };
}
