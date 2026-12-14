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

/** Faz um GET na api-nodu com o token informado e devolve a resposta sem interpretá-la. */
export function requestApi(path: string, token: string): Promise<Response> {
    return fetch(`${serverEnv().NODU_API_URL}${path}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        cache: 'no-store',
    });
}

/** Converte uma resposta de erro da api-nodu em `ApiError`. */
export async function toApiError(response: Response): Promise<ApiError> {
    const body = (await response.json().catch(() => ({}))) as { code?: unknown; message?: unknown };
    return new ApiError(
        response.status,
        typeof body.code === 'string' ? body.code : `HTTP_${response.status}`,
        typeof body.message === 'string' ? body.message : response.statusText,
    );
}

const invalidResponse = (path: string) =>
    new ApiError(502, 'INVALID_RESPONSE', `Resposta inesperada de ${path}`);

function parseJson(text: string, path: string): unknown {
    try {
        return JSON.parse(text);
    } catch {
        throw invalidResponse(path);
    }
}

/**
 * Lê um recurso da api-nodu com o token da sessão e valida a resposta com o schema.
 * Com 401 leva à página de sessão encerrada; demais erros viram `ApiError`.
 */
export async function apiFetch<S extends z.ZodType>(path: string, schema: S): Promise<z.infer<S>> {
    const response = await requestApi(path, await accessToken());

    if (response.status === 401) redirect(await sessionEndedFromHere());
    if (!response.ok) throw await toApiError(response);

    const text = response.status === 204 ? '' : await response.text();
    const parsed = schema.safeParse(text === '' ? undefined : parseJson(text, path));
    if (!parsed.success) throw invalidResponse(path);
    return parsed.data;
}
