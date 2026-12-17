/**
 * Estado e utilitários comuns das Server Actions de escrita.
 *
 * @module action-state
 * @author presencia.com.br
 */
import { ApiError } from '@/lib/api/errors';
import { requireRoles } from '@/lib/auth/require-roles';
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

/** Valor de texto de um campo do formulário; vazio quando falta ou não é texto. */
export function formText(form: FormData, key: string): string {
    const value = form.get(key);
    return typeof value === 'string' ? value : '';
}

/** Número de versão enviado num campo (inteiro seguro a partir de 0); `null` quando o campo não é um número assim. */
export function formVersion(form: FormData, key: string): number | null {
    const value = formText(form, key);
    const version = /^\d+$/.test(value) ? Number(value) : null;
    return version !== null && Number.isSafeInteger(version) ? version : null;
}

/** Os valores de texto enviados, por campo; ficam no estado de erro para o formulário não perdê-los. */
export function echo(form: FormData): Record<string, string[]> {
    const values: Record<string, string[]> = {};
    for (const [key, value] of form.entries()) {
        if (typeof value === 'string') (values[key] ??= []).push(value);
    }
    return values;
}

/**
 * Converte uma falha da API em estado da ação; erro inesperado vira mensagem genérica.
 * `fieldOf` diz em que campo mostrar a mensagem de um código de erro que não traz `errors`.
 */
export function failure(
    error: unknown,
    context: string,
    form?: FormData,
    fieldOf: Readonly<Record<string, string>> = {},
): ActionState {
    // `redirect()` (sessão encerrada, 401) e `notFound()` lançam: precisam seguir até o Next.
    unstable_rethrow(error);
    const values = form ? { values: echo(form) } : {};
    // Resposta fora do contrato traz o caminho da API na mensagem: não vai para a tela.
    if (error instanceof ApiError && error.code !== 'INVALID_RESPONSE') {
        const field = fieldOf[error.code];
        const fieldErrors = field
            ? { [field]: [error.message] }
            : Object.keys(error.fieldErrors).length > 0
              ? error.fieldErrors
              : undefined;
        return {
            ok: false,
            message: error.message,
            ...(fieldErrors ? { fieldErrors } : {}),
            ...values,
        };
    }
    console.error(`Falha ao ${context}: ${error instanceof Error ? error.name : typeof error}`);
    return { ok: false, message: 'Não foi possível concluir esta operação.', ...values };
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

const COMPANY_CHANGED: ActionState = {
    ok: false,
    message: 'A empresa mudou. Recarregue a página.',
};

/**
 * Exige o papel de proprietário e recusa o envio feito numa página aberta em outra empresa: depois
 * de trocar de empresa, uma aba antiga mandaria a mudança para a empresa nova.
 * `workspaceId` é a empresa da sessão quando a página foi montada.
 */
export async function staleCompany(workspaceId: string): Promise<ActionState | null> {
    const me = await requireRoles('owner');
    return workspaceId === me.workspace.id ? null : COMPANY_CHANGED;
}
