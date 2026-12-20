/**
 * Server Actions da administração de usuários.
 *
 * @module users
 * @author presencia.com.br
 */
'use server';
import { CONFIG_ROUTES } from '@/lib/_utils/navigation/config-routes';
import { findUser } from '@/lib/api/users';

import { echo, formText } from '@/lib/_utils/form-data';
import { isUuid } from '@/lib/_utils/is-uuid';
import { productRole } from '@/lib/_utils/product-role';
import { WORKSPACE_FIELD } from '@/lib/_utils/workspace-field';
import { apiSend } from '@/lib/api/client';
import { type ActionState, failure as sharedFailure } from '@/lib/api/form-state';
import { type Role, roleSchema } from '@/lib/api/schemas/me';
import { userSchema } from '@/lib/api/schemas/users';
import { accessManagement, type MemberChange } from '@/lib/auth/access-management';
import { accessToken } from '@/lib/auth/current-session';
import { requireOwnerForm } from '@/lib/auth/require-owner-form';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

/** Associa o nome inválido ao campo do formulário. */
const failure = (error: unknown, context: string, form?: FormData) =>
    sharedFailure(error, context, form, { PROFILE_NAME_INVALID: 'name' });

const NOT_FOUND: ActionState = { ok: false, message: 'Pessoa não encontrada.' };
const LIST_PATH = CONFIG_ROUTES.users;
const ARCHIVED_PATH = CONFIG_ROUTES.archivedUsers;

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

/** Informa a alteração parcial quando o auth já aceitou a operação. */
function afterAuth(state: ActionState, identityId: string | null, message: string): ActionState {
    return identityId === null || state.ok ? state : { ...state, message };
}

/** Identidade lida da lista de pessoas da API. */
async function identityOf(
    id: string,
    archived: boolean,
    context: string,
): Promise<{ identityId: string | null } | { failed: ActionState }> {
    try {
        const user = await findUser(id, { archived });
        return user ? { identityId: user.identityId } : { failed: NOT_FOUND };
    } catch (error) {
        return { failed: await failure(error, context) };
    }
}

/** Salva papéis, situação (caixa Ativa) e telas ocultas de uma pessoa (só proprietário). */
export async function updateUserAccessAction(
    id: string,
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await requireOwnerForm(form);
    if (stale) return stale;
    const workspaceId = formText(form, WORKSPACE_FIELD);
    if (!isUuid(id)) return NOT_FOUND;
    const role = productRole(markedRoles(form));
    if (!role) return { ok: false, message: 'Marque ao menos um papel.', values: echo(form) };
    const person = await identityOf(id, false, 'salvar acessos');
    if ('failed' in person) return person.failed;
    const { identityId } = person;
    const body = {
        roles: form.getAll('roles').filter(role => typeof role === 'string'),
        hiddenScreens: form.getAll('hiddenScreens').filter(screen => typeof screen === 'string'),
    };
    try {
        await changeAccess(workspaceId, identityId, {
            role,
            status: form.has('active') ? 'active' : 'disabled',
        });
    } catch (error) {
        return failure(error, 'salvar acessos', form);
    }
    try {
        await apiSend(`/users/${id}`, userSchema, { method: 'PATCH', body });
    } catch (error) {
        return afterAuth(
            await failure(error, 'salvar acessos', form),
            identityId,
            'O acesso foi alterado no login central, mas a NODU não salvou os papéis e as telas ocultas. Salve de novo.',
        );
    }
    revalidatePath(LIST_PATH);
    return { ok: true, message: 'Acessos salvos.' };
}

/** Executa a alteração de arquivo após conferir empresa e identidade. */
async function changeUserArchive(
    id: string,
    form: FormData,
    options: {
        archived: boolean;
        verb: 'archive' | 'restore';
        status: 'active' | 'disabled';
        context: string;
        partialMessage: string;
        redirectTo: string;
    },
): Promise<ActionState> {
    const stale = await requireOwnerForm(form);
    if (stale) return stale;
    if (!isUuid(id)) return NOT_FOUND;
    const workspaceId = formText(form, WORKSPACE_FIELD);
    const person = await identityOf(id, options.archived, options.context);
    if ('failed' in person) return person.failed;
    const { identityId } = person;
    try {
        await changeAccess(workspaceId, identityId, { status: options.status });
    } catch (error) {
        return failure(error, options.context);
    }
    try {
        await apiSend(`/users/${id}/${options.verb}`, userSchema, { method: 'POST' });
    } catch (error) {
        return afterAuth(await failure(error, options.context), identityId, options.partialMessage);
    }
    revalidatePath(LIST_PATH);
    revalidatePath(ARCHIVED_PATH);
    redirect(options.redirectTo);
}
/** Arquiva uma pessoa e desativa seu acesso no login central. */
export async function archiveUserAction(
    id: string,
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    return changeUserArchive(id, form, {
        archived: false,
        verb: 'archive',
        status: 'disabled',
        context: 'arquivar pessoa',
        partialMessage:
            'O acesso foi desativado no login central, mas a NODU não arquivou a pessoa. Tente arquivar de novo.',
        redirectTo: LIST_PATH,
    });
}
/** Restaura uma pessoa e reativa seu acesso no login central. */
export async function restoreUserAction(
    id: string,
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    return changeUserArchive(id, form, {
        archived: true,
        verb: 'restore',
        status: 'active',
        context: 'restaurar pessoa',
        partialMessage:
            'O acesso foi reativado no login central, mas a NODU não restaurou a pessoa. Tente restaurar de novo.',
        redirectTo: `${LIST_PATH}?restaurada=1`,
    });
}
