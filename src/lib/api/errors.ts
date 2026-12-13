/**
 * Erro devolvido pela api-nodu ou resposta fora do contrato.
 *
 * @module errors
 * @author presencia.com.br
 */

/** Erro da api-nodu com status, código e erros por campo. */
export class ApiError extends Error {
    constructor(
        readonly status: number,
        readonly code: string,
        message: string,
        readonly fieldErrors: Record<string, string[]> = {},
    ) {
        super(message);
        this.name = 'ApiError';
    }
}
