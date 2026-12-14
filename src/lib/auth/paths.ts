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
export const authProductsUrl = (issuer: string) => `${issuer.replace(/\/+$/, '')}/produtos`;

/** Página que avisa que a sessão terminou. */
export const SESSION_ENDED_PATH = '/sessao-expirada';

/** Página que avisa que a empresa escolhida na tela de produtos não usa a NODU. */
export const NO_ENVIRONMENT_PATH = '/sem-ambiente';

/** Página de acesso ainda não liberado. */
export const ACCESS_DENIED_PATH = '/acesso-negado';

/** Página que orienta a confirmar o e-mail pelo "Esqueci minha senha" do login central. */
export const CONFIRM_EMAIL_PATH = '/confirmar-email';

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

/** Página de sessão encerrada levando o caminho de volta. */
export const sessionEndedPath = (returnTo?: string) => withQuery(SESSION_ENDED_PATH, { returnTo });

/** Página de erro de acesso pelo motivo. */
export const accessErrorPath = (motivo: 'login' | 'indisponivel' | 'saida') =>
    withQuery(ACCESS_ERROR_PATH, { motivo });
