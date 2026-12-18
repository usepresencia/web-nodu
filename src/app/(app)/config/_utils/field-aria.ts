/**
 * Utilitários compartilhados de field-aria.
 *
 * @module field-aria
 * @author presencia.com.br
 */
/** Associa o controle às mensagens de erro e dica. */
export function fieldAria(
    errors: Record<string, string[]>,
    field: string,
    id: string,
    hint = false,
) {
    const invalid = !!errors[field]?.[0];
    return {
        'aria-invalid': invalid,
        'aria-describedby':
            [hint ? `${id}-hint` : '', invalid ? `${id}-error` : ''].filter(Boolean).join(' ') ||
            undefined,
    };
}
