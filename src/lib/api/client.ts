/**
 * Cliente da api-nodu, só no servidor, com o token da sessão e validação zod.
 *
 * @module client
 * @author presencia.com.br
 */
import { serverEnv } from '@/config/env.server';
import { accessToken } from '@/lib/auth/current-session';
import { SESSION_ENDED_PATH } from '@/lib/auth/paths';
import { CORRELATION_HEADER, currentCorrelationId } from '@/lib/correlation';
import { redirect } from 'next/navigation';
import 'server-only';
import type { z } from 'zod';
import { ApiError } from './errors';

/** Escrita na api-nodu: método e corpo JSON opcional. */
export type RequestInitApi = { method: 'POST' | 'PATCH' | 'PUT'; body?: unknown };

/** Chama a api-nodu com o token informado (GET, ou escrita com `init`) e devolve a resposta sem interpretá-la. */
export async function requestApi(
    path: string,
    token: string,
    init?: RequestInitApi,
): Promise<Response> {
    const hasBody = init?.body !== undefined;
    const correlationId = await currentCorrelationId();
    return fetch(`${serverEnv().NODU_API_URL}${path}`, {
        method: init?.method ?? 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
            ...(correlationId ? { [CORRELATION_HEADER]: correlationId } : {}),
            ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(hasBody ? { body: JSON.stringify(init.body) } : {}),
        cache: 'no-store',
    });
}

/** Converte uma resposta de erro da api-nodu em `ApiError`. */
export async function toApiError(response: Response): Promise<ApiError> {
    const body = (await response.json().catch(() => ({}))) as {
        code?: unknown;
        message?: unknown;
        errors?: unknown;
    };
    return new ApiError(
        response.status,
        typeof body.code === 'string' ? body.code : `HTTP_${response.status}`,
        typeof body.message === 'string' ? body.message : response.statusText,
        toFieldErrors(body.errors),
    );
}

/** Mensagens por campo de uma resposta 400; ignora o que não for texto e qualquer outro formato. */
function toFieldErrors(errors: unknown): Record<string, string[]> {
    if (typeof errors !== 'object' || errors === null || Array.isArray(errors)) return {};
    const result: Record<string, string[]> = {};
    for (const [field, messages] of Object.entries(errors)) {
        if (Array.isArray(messages)) {
            result[field] = messages.filter((m): m is string => typeof m === 'string');
        }
    }
    return result;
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

async function call<S extends z.ZodType>(
    path: string,
    schema: S,
    init?: RequestInitApi,
): Promise<z.infer<S>> {
    const response = await requestApi(path, await accessToken(), init);

    if (response.status === 401) redirect(SESSION_ENDED_PATH);
    if (!response.ok) throw await toApiError(response);

    const text = response.status === 204 ? '' : await response.text();
    const parsed = schema.safeParse(text === '' ? undefined : parseJson(text, path));
    if (!parsed.success) throw invalidResponse(path);
    return parsed.data;
}

/**
 * Lê um recurso da api-nodu com o token da sessão e valida a resposta com o schema.
 * Com 401 leva à página de sessão encerrada; demais erros viram `ApiError`.
 */
export function apiFetch<S extends z.ZodType>(path: string, schema: S): Promise<z.infer<S>> {
    return call(path, schema);
}

/**
 * Escreve na api-nodu (POST, PATCH ou PUT com corpo JSON) e valida a resposta 2xx com o schema;
 * 204 vale `undefined` (use `z.undefined()`). Mesmas regras de 401 e de erro do `apiFetch`.
 */
export function apiSend<S extends z.ZodType>(
    path: string,
    schema: S,
    init: RequestInitApi,
): Promise<z.infer<S>> {
    return call(path, schema, init);
}
