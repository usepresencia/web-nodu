/**
 * Estado e utilitários comuns das Server Actions de escrita.
 *
 * @module form-state
 * @author presencia.com.br
 */
import { echo } from '@/lib/_utils/form-data';
import { GENERIC_FAILURE_MESSAGE, REVIEW_MESSAGE } from '@/lib/_utils/messages';
import { ApiError } from '@/lib/api/errors';
import { currentCorrelationId } from '@/lib/correlation';
import { logError } from '@/lib/log';
import { unstable_rethrow } from 'next/navigation';

/** Resultado de uma ação: sucesso, ou mensagem e erros por campo. */
export type ActionState =
    | { ok: true; message?: string }
    | {
          ok: false;
          message: string;
          fieldErrors?: Record<string, string[]>;
          /** O que foi enviado (campo a campo), para o formulário manter as marcações. */
          values?: Record<string, string[]>;
      };

/**
 * Converte uma falha da API em estado da ação; erro inesperado vira mensagem genérica.
 * `fieldOf` diz em que campo mostrar a mensagem de um código de erro que não traz `errors`.
 */
export async function failure(
    error: unknown,
    context: string,
    form?: FormData,
    fieldOf: Readonly<Record<string, string>> = {},
): Promise<ActionState> {
    unstable_rethrow(error);
    const values = form ? { values: echo(form) } : {};
    if (error instanceof ApiError && error.code !== 'INVALID_RESPONSE') {
        const field = fieldOf[error.code];
        const fieldErrors =
            Object.keys(error.fieldErrors).length > 0
                ? error.fieldErrors
                : field
                  ? { [field]: [error.message] }
                  : undefined;
        return {
            ok: false,
            message: error.message,
            ...(fieldErrors ? { fieldErrors } : {}),
            ...values,
        };
    }
    logError(`Falha ao ${context}`, { correlationId: await currentCorrelationId(), error });
    return { ok: false, message: GENERIC_FAILURE_MESSAGE, ...values };
}

/** Recusa de versão que não é número inteiro. */
export const INVALID_VERSION: ActionState = {
    ok: false,
    message: 'Versão inválida. Recarregue a página.',
};

/** Recusa de registro sem identificador. */
export const INVALID_RECORD: ActionState = {
    ok: false,
    message: 'Registro inválido. Recarregue a página.',
};

/** Recusa os campos inválidos e preserva os valores enviados. */
export function invalidForm(
    form: FormData,
    fieldErrors: Record<string, string[] | undefined>,
): ActionState {
    return {
        ok: false,
        message: REVIEW_MESSAGE,
        fieldErrors: Object.fromEntries(
            Object.entries(fieldErrors).filter(
                (entry): entry is [string, string[]] => entry[1] !== undefined,
            ),
        ),
        values: echo(form),
    };
}
