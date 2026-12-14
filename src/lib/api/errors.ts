/**
 * Erro devolvido pela api-nodu ou resposta fora do contrato.
 *
 * @module errors
 * @author presencia.com.br
 */

/** Código da api-nodu para perfil sem acesso liberado. */
export const ACCESS_NOT_GRANTED = 'ACCESS_NOT_GRANTED';

/** Código da api-nodu para e-mail ainda não confirmado no login central. */
export const EMAIL_NOT_VERIFIED = 'EMAIL_NOT_VERIFIED';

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
