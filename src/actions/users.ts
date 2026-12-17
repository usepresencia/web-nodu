/**
 * Server Actions da administração de usuários.
 *
 * @module users
 * @author presencia.com.br
 */
'use server';

import { isUuid } from '@/lib/_utils/is-uuid';
import { productRole } from '@/lib/_utils/product-role';
import { WORKSPACE_FIELD } from '@/lib/_utils/workspace-field';
import { apiFetch, apiSend } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import { type Role, roleSchema } from '@/lib/api/schemas/me';
import { userSchema, usersSchema } from '@/lib/api/schemas/users';
import { accessManagement, type MemberChange } from '@/lib/auth/access-management';
import { accessToken } from '@/lib/auth/current-session';
import { requireRoles } from '@/lib/auth/require-roles';
import { revalidatePath } from 'next/cache';
import { redirect, unstable_rethrow } from 'next/navigation';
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
    // `redirect()` (sessão encerrada, 401) e `notFound()` lançam: precisam seguir até o Next.
    unstable_rethrow(error);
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

const COMPANY_CHANGED: UserActionState = {
    ok: false,
    message: 'A empresa mudou. Recarregue a página.',
};

/**
 * Exige o papel de proprietário e recusa o envio feito numa página aberta em outra empresa: depois
 * de trocar de empresa, uma aba antiga mandaria o convite ou a mudança para a empresa nova.
 * `workspaceId` é a empresa da sessão quando a página foi montada.
 */
async function staleCompany(workspaceId: string): Promise<UserActionState | null> {
    const me = await requireRoles('owner');
    return workspaceId === me.workspace.id ? null : COMPANY_CHANGED;
}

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
    const workspaceId = text(form, WORKSPACE_FIELD);
    const stale = await staleCompany(workspaceId);
    if (stale) return stale;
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
        ({ emailSent } = await accessManagement(await accessToken(), workspaceId).invite(
            parsed.data,
        ));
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
async function changeAccess(
    workspaceId: string,
    identityId: string | null,
    change: MemberChange,
): Promise<void> {
    if (identityId === null) return;
    await accessManagement(await accessToken(), workspaceId).changeMember(identityId, change);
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

/**
 * A pessoa no login central, lida da api-nodu: o `identityId` nunca vem do navegador, para um
 * formulário alterado não mudar o auth de uma pessoa e a NODU de outra. A API não tem busca
 * individual: a pessoa sai da lista (arquivadas para restaurar, as demais para o resto).
 */
async function identityOf(
    id: string,
    archived: boolean,
    context: string,
): Promise<{ identityId: string | null } | { failed: UserActionState }> {
    try {
        const { users } = await apiFetch(`/users?archived=${archived}`, usersSchema);
        const user = users.find(candidate => candidate.id === id);
        return user ? { identityId: user.identityId } : { failed: NOT_FOUND };
    } catch (error) {
        return { failed: failure(error, context) };
    }
}

/** Salva papéis, situação (caixa Ativa) e telas ocultas de uma pessoa (só proprietário). */
export async function updateUserAccessAction(
    id: string,
    _previous: UserActionState | null,
    form: FormData,
): Promise<UserActionState> {
    const workspaceId = text(form, WORKSPACE_FIELD);
    const stale = await staleCompany(workspaceId);
    if (stale) return stale;
    if (!isUuid(id)) return NOT_FOUND;
    const role = productRole(markedRoles(form));
    // Sem papel, a NODU ficaria sem painel e o auth com o papel antigo: as duas pontas divergiriam.
    if (!role) return { ok: false, message: 'Marque ao menos um papel.', values: echo(form) };
    const person = await identityOf(id, false, 'salvar acessos');
    if ('failed' in person) return person.failed;
    const { identityId } = person;
    // A situação ativa é do login central: a NODU a recebe pelo webhook, não por este PATCH.
    const body = {
        roles: form.getAll('roles').filter(role => typeof role === 'string'),
        hiddenScreens: form.getAll('hiddenScreens').filter(screen => typeof screen === 'string'),
    };
    try {
        // O auth decide primeiro (último proprietário, o próprio acesso); só então a NODU grava.
        await changeAccess(workspaceId, identityId, {
            role,
            status: form.has('active') ? 'active' : 'disabled',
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
export async function archiveUserAction(id: string, workspaceId: string): Promise<UserActionState> {
    const stale = await staleCompany(workspaceId);
    if (stale) return stale;
    if (!isUuid(id)) return NOT_FOUND;
    const person = await identityOf(id, false, 'arquivar pessoa');
    if ('failed' in person) return person.failed;
    const { identityId } = person;
    try {
        await changeAccess(workspaceId, identityId, { status: 'disabled' });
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
export async function restoreUserAction(id: string, workspaceId: string): Promise<UserActionState> {
    const stale = await staleCompany(workspaceId);
    if (stale) return stale;
    if (!isUuid(id)) return NOT_FOUND;
    const person = await identityOf(id, true, 'restaurar pessoa');
    if ('failed' in person) return person.failed;
    const { identityId } = person;
    try {
        await changeAccess(workspaceId, identityId, { status: 'active' });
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
export async function resendInvitationAction(
    id: string,
    _previous: UserActionState | null,
    form: FormData,
): Promise<UserActionState> {
    const workspaceId = text(form, WORKSPACE_FIELD);
    const stale = await staleCompany(workspaceId);
    if (stale) return stale;
    if (!isUuid(id)) return INVITATION_NOT_FOUND;
    let emailSent: boolean;
    try {
        ({ emailSent } = await accessManagement(await accessToken(), workspaceId).resend(id));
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
export async function cancelInvitationAction(
    id: string,
    _previous: UserActionState | null,
    form: FormData,
): Promise<UserActionState> {
    const workspaceId = text(form, WORKSPACE_FIELD);
    const stale = await staleCompany(workspaceId);
    if (stale) return stale;
    if (!isUuid(id)) return INVITATION_NOT_FOUND;
    try {
        await accessManagement(await accessToken(), workspaceId).cancel(id);
    } catch (error) {
        return failure(error, 'cancelar convite');
    }
    revalidatePath(LIST_PATH);
    return { ok: true, message: 'Convite cancelado.' };
}
