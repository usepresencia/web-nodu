/**
 * Caminhos de login, sessão e acesso usados pelo proxy, pelas rotas e pelas páginas.
 *
 * @module paths
 * @author presencia.com.br
 */

/** Rota que inicia o login no login central. */
export const LOGIN_PATH = '/api/auth/login';

/** Página inicial da área logada. */
export const HOME_PATH = '/inicio';

/** Tela de produtos do login central, aonde a pessoa vai depois de entrar sem um caminho pedido. */
export const authProductsUrl = (issuer: string) => new URL('/produtos', issuer).toString();

/** Página que avisa que a sessão terminou. */
export const SESSION_ENDED_PATH = '/sessao-expirada';

/** Página de acesso ainda não liberado. */
export const ACCESS_DENIED_PATH = '/acesso-negado';

/** Página de falha no login ou na saída. */
export const ACCESS_ERROR_PATH = '/erro-de-acesso';

/** Cabeçalho em que o proxy informa ao servidor o caminho da página pedida. */
export const REQUEST_PATH_HEADER = 'x-nodu-path';

const withQuery = (path: string, query: Record<string, string | undefined>) => {
    const entries = Object.entries(query).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1] !== '',
    );
    return entries.length ? `${path}?${new URLSearchParams(entries).toString()}` : path;
};

const INTERNAL_PATH = /^\/(?!\/)[^\\\p{Cc}]*$/u;

/**
 * Indica se o caminho é interno à NODU (evita redirecionar para outro site): começa com uma
 * única `/` e não tem barra invertida nem caractere de controle, como o filtro do login central.
 */
export function isSafeInternalPath(path: string): boolean {
    return INTERNAL_PATH.test(path);
}

/** Rota de login levando o caminho de volta. */
export const loginPath = (returnTo?: string) => withQuery(LOGIN_PATH, { returnTo });

/** Página de sessão encerrada levando o caminho de volta. */
export const sessionEndedPath = (returnTo?: string) => withQuery(SESSION_ENDED_PATH, { returnTo });

/** Página de erro de acesso pelo motivo. */
export const accessErrorPath = (motivo: 'login' | 'indisponivel' | 'saida') =>
    withQuery(ACCESS_ERROR_PATH, { motivo });
