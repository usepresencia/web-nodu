/**
 * Server Actions de administração de convites.
 *
 * @module invitations
 * @author presencia.com.br
 */
'use server';
import { CONFIG_ROUTES } from '@/lib/_utils/navigation/config-routes';
import { invalidForm } from '@/lib/api/form-state';

import { formText } from '@/lib/_utils/form-data';
import { isUuid } from '@/lib/_utils/is-uuid';
import { WORKSPACE_FIELD } from '@/lib/_utils/workspace-field';
import { type ActionState, failure as sharedFailure } from '@/lib/api/form-state';
import { roleSchema } from '@/lib/api/schemas/me';
import { accessManagement } from '@/lib/auth/access-management';
import { accessToken } from '@/lib/auth/current-session';
import { requireOwnerForm } from '@/lib/auth/require-owner-form';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

/** Associa o nome inválido ao campo do formulário. */
const failure = (error: unknown, context: string, form?: FormData) =>
    sharedFailure(error, context, form, { PROFILE_NAME_INVALID: 'name' });

const LIST_PATH = CONFIG_ROUTES.users;
const INVITATION_NOT_FOUND: ActionState = { ok: false, message: 'Convite não encontrado.' };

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
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await requireOwnerForm(form);
    if (stale) return stale;
    const workspaceId = formText(form, WORKSPACE_FIELD);
    const parsed = inviteSchema.safeParse({
        name: formText(form, 'name'),
        email: formText(form, 'email'),
        role: formText(form, 'role'),
    });
    if (!parsed.success) {
        return invalidForm(form, z.flattenError(parsed.error).fieldErrors);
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

/** Reenvia um convite pendente (só proprietário); o auth recusa antes de um minuto. */
export async function resendInvitationAction(
    id: string,
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await requireOwnerForm(form);
    if (stale) return stale;
    const workspaceId = formText(form, WORKSPACE_FIELD);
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
    _previous: ActionState | null,
    form: FormData,
): Promise<ActionState> {
    const stale = await requireOwnerForm(form);
    if (stale) return stale;
    const workspaceId = formText(form, WORKSPACE_FIELD);
    if (!isUuid(id)) return INVITATION_NOT_FOUND;
    try {
        await accessManagement(await accessToken(), workspaceId).cancel(id);
    } catch (error) {
        return failure(error, 'cancelar convite');
    }
    revalidatePath(LIST_PATH);
    return { ok: true, message: 'Convite cancelado.' };
}
