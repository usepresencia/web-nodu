/**
 * Cliente da API de gestão de acesso do login central, só no servidor.
 *
 * @module access-management
 * @author presencia.com.br
 */
import { serverEnv } from '@/config/env.server';
import { toApiError } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import { memberSchema, membersSchema, sentInvitationSchema } from '@/lib/api/schemas/access';
import { currentCorrelationId } from '@/lib/correlation';
import { logError } from '@/lib/log';
import 'server-only';
import { z } from 'zod';

/** Mensagem para quando o login central não responde ou responde fora do contrato. */
export const AUTH_UNAVAILABLE_MESSAGE =
    'Não foi possível falar com o login central. Tente de novo.';

const PRODUCT = 'nodu';

const unavailable = () => new ApiError(503, 'AUTH_UNAVAILABLE', AUTH_UNAVAILABLE_MESSAGE);

/** Quanto esperar o auth antes de tratá-lo como indisponível (um auth travado não prende a tela). */
const AUTH_TIMEOUT_MS = 5_000;

/** Mudança de vínculo aceita pelo login central. */
export type MemberChange = { role?: string; status?: 'active' | 'disabled' };

/**
 * Gestão do acesso à NODU no login central, em nome da pessoa do `token` (o access token da sessão,
 * que vai em `X-Actor-Token`) e com a credencial do client `web-nodu`. `workspaceId` é a empresa
 * (UUID) que o chamador já conferiu com a da sessão; aqui não se consulta a sessão, para um
 * redirect dela não ser engolido por quem captura erros. Recusas do auth viram
 * `ApiError` com o código e a mensagem dele; falha de rede, erro 5xx sem mensagem própria ou
 * resposta fora do contrato viram `AUTH_UNAVAILABLE`.
 */
export function accessManagement(token: string, workspaceId: string) {
    const env = serverEnv();
    const issuer = env.AUTH_ISSUER.replace(/\/+$/, '');
    /** Rota da empresa no produto NODU. */
    const workspace = `${issuer}/access/workspaces/${workspaceId}/products/${PRODUCT}`;
    const basic = Buffer.from(
        `${encodeURIComponent(env.AUTH_CLIENT_ID)}:${encodeURIComponent(env.AUTH_CLIENT_SECRET)}`,
    ).toString('base64');

    async function call<S extends z.ZodType>(
        url: string,
        method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
        schema: S,
        body?: unknown,
    ): Promise<z.infer<S>> {
        // O prazo vale para a resposta e para a leitura do corpo.
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), AUTH_TIMEOUT_MS);
        try {
            return await send(url, method, schema, body, controller.signal);
        } finally {
            clearTimeout(timer);
        }
    }

    async function send<S extends z.ZodType>(
        url: string,
        method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
        schema: S,
        body: unknown,
        signal: AbortSignal,
    ): Promise<z.infer<S>> {
        let response: Response;
        try {
            response = await fetch(url, {
                method,
                headers: {
                    Authorization: `Basic ${basic}`,
                    'X-Actor-Token': token,
                    Accept: 'application/json',
                    ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
                },
                ...(body === undefined ? {} : { body: JSON.stringify(body) }),
                cache: 'no-store',
                signal,
            });
        } catch (error) {
            logError('Login central indisponível', {
                correlationId: await currentCorrelationId(),
                error,
            });
            throw unavailable();
        }
        if (!response.ok) {
            const error = await toApiError(response);
            const ownMessage = !error.code.startsWith('HTTP_') && error.code !== 'INTERNAL_ERROR';
            if (response.status >= 500 && !ownMessage) throw unavailable();
            return Promise.reject(error);
        }
        const payload: unknown =
            response.status === 204 ? undefined : await response.json().catch(() => null);
        const parsed = schema.safeParse(payload);
        if (!parsed.success) throw unavailable();
        return parsed.data;
    }

    return {
        listMembers: () => call(`${workspace}/members`, 'GET', membersSchema),
        invite: (input: { email: string; name: string; role: string }) =>
            call(`${workspace}/invitations`, 'POST', sentInvitationSchema, input),
        resend: (id: string) =>
            call(`${issuer}/access/invitations/${id}/resend`, 'POST', sentInvitationSchema),
        cancel: (id: string) => call(`${issuer}/access/invitations/${id}`, 'DELETE', z.undefined()),
        changeMember: (identityId: string, change: MemberChange) =>
            call(
                `${workspace}/members/${encodeURIComponent(identityId)}`,
                'PATCH',
                memberSchema,
                change,
            ),
    };
}
