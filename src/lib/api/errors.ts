/**
 * Erro devolvido pela api-nodu ou resposta fora do contrato.
 *
 * @module errors
 * @author presencia.com.br
 */

/** Código da api-nodu para perfil sem acesso liberado. */
export const ACCESS_NOT_GRANTED = 'ACCESS_NOT_GRANTED';

/** Erro da api-nodu com status e código. */
export class ApiError extends Error {
    constructor(
        readonly status: number,
        readonly code: string,
        message: string,
        /** Mensagens por campo de uma validação 400. */
        readonly fieldErrors: Record<string, string[]> = {},
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

/** Mensagem de indisponibilidade do login central. */
export const AUTH_UNAVAILABLE_MESSAGE =
    'Não foi possível falar com o login central. Tente de novo.';
/** Erro de indisponibilidade do login central. */
export const authUnavailable = () =>
    new ApiError(503, 'AUTH_UNAVAILABLE', AUTH_UNAVAILABLE_MESSAGE);
