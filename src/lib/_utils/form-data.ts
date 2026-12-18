/**
 * Utilitários compartilhados de form-data.
 *
 * @module form-data
 * @author presencia.com.br
 */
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
