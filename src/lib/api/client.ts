/**
 * Cliente da api-nodu, só no servidor, com o token da sessão e validação zod.
 *
 * @module client
 * @author presencia.com.br
 */
import { serverEnv } from '@/config/env.server';
import { accessToken, sessionEndedFromHere } from '@/lib/auth/current-session';
import { redirect } from 'next/navigation';
import 'server-only';
import type { z } from 'zod';
import { ApiError } from './errors';

type ApiFetchInit = {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
};

function readFieldErrors(errors: unknown): Record<string, string[]> {
    if (typeof errors !== 'object' || errors === null) return {};
    return Object.fromEntries(
        Object.entries(errors).filter(
            (entry): entry is [string, string[]] =>
                Array.isArray(entry[1]) && entry[1].every(item => typeof item === 'string'),
        ),
    );
}

async function toApiError(response: Response): Promise<ApiError> {
    const body = (await response.json().catch(() => ({}))) as {
        code?: unknown;
        message?: unknown;
        errors?: unknown;
    };
    return new ApiError(
        response.status,
        typeof body.code === 'string' ? body.code : `HTTP_${response.status}`,
        typeof body.message === 'string' ? body.message : response.statusText,
        readFieldErrors(body.errors),
    );
}

/**
 * Chama a api-nodu com o token da sessão e valida a resposta com o schema.
 * Com 401 leva à página de sessão encerrada; demais erros viram `ApiError`.
 */
export async function apiFetch<S extends z.ZodType>(
    path: string,
    schema: S,
    { method = 'GET', body }: ApiFetchInit = {},
): Promise<z.infer<S>> {
    const headers: Record<string, string> = {
        Authorization: `Bearer ${await accessToken()}`,
        Accept: 'application/json',
    };
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    const response = await fetch(`${serverEnv().NODU_API_URL}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        cache: 'no-store',
    });

    if (response.status === 401) redirect(await sessionEndedFromHere());
    if (!response.ok) throw await toApiError(response);

    const text = response.status === 204 ? '' : await response.text();
    const parsed = schema.safeParse(text === '' ? undefined : JSON.parse(text));
    if (!parsed.success)
        throw new ApiError(502, 'INVALID_RESPONSE', `Resposta inesperada de ${path}`);
    return parsed.data;
}
