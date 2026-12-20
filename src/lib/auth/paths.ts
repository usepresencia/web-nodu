/**
 * Caminhos de login, sessão e acesso usados pelo proxy, pelas rotas e pelas páginas.
 *
 * @module paths
 * @author presencia.com.br
 */

import { withoutTrailingSlash } from '@/lib/_utils/url';

/** Rota de retorno do login central. */
export const CALLBACK_PATH = '/api/auth/callback';

/** Rota que inicia o login no login central. */
export const LOGIN_PATH = '/api/auth/login';

/** Página inicial da área logada. */
export const HOME_PATH = '/inicio';

/** Tela de produtos do login central, aonde a pessoa vai depois de entrar sem um caminho pedido. */
export const authProductsUrl = (issuer: string) => `${withoutTrailingSlash(issuer)}/produtos`;

/** Página que avisa que a sessão terminou. */
export const SESSION_ENDED_PATH = '/sessao-expirada';

/** Página de acesso ainda não liberado. */
export const ACCESS_DENIED_PATH = '/acesso-negado';

/** Página de falha no login ou na saída. */
export const ACCESS_ERROR_PATH = '/erro-de-acesso';

const withQuery = (path: string, query: Record<string, string | undefined>) => {
    const entries = Object.entries(query).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1] !== '',
    );
    return entries.length ? `${path}?${new URLSearchParams(entries).toString()}` : path;
};

const MAX_RETURN_LENGTH = 2048;
const INTERNAL_PATH = /^\/(?!\/)[^\\\p{Cc}]*$/u;

/**
 * Devolve o caminho quando ele é interno à NODU, com as mesmas regras do login central: uma única
 * `/` no início, sem barra invertida nem caractere de controle e com até 2048 caracteres.
 */
export const safeReturnTo = (path: string | undefined) =>
    path && path.length <= MAX_RETURN_LENGTH && INTERNAL_PATH.test(path) ? path : undefined;

/** Rota de login levando o caminho de volta. */
export const loginPath = (returnTo?: string) => withQuery(LOGIN_PATH, { returnTo });

/** Rota de login numa empresa, levando o caminho de volta. */
export const tenantLoginPath = (tenant: string, returnTo?: string) =>
    withQuery(LOGIN_PATH, { empresa: tenant, returnTo });

/** Página de erro de acesso pelo motivo. */
export const accessErrorPath = (motivo: 'login' | 'indisponivel' | 'saida') =>
    withQuery(ACCESS_ERROR_PATH, { motivo });
