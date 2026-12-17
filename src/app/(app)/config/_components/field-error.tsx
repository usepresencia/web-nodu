/**
 * Mensagem de erro junto de um campo de formulário.
 *
 * @module field-error
 * @author presencia.com.br
 */

/** Primeira mensagem do campo, com o id `<campo>-error` que o campo cita em `aria-describedby`. */
export function FieldError({ field, errors }: { field: string; errors: Record<string, string[]> }) {
    const message = errors[field]?.[0];
    return message ? (
        <p id={`${field}-error`} className="text-destructive text-sm">
            {message}
        </p>
    ) : null;
}
