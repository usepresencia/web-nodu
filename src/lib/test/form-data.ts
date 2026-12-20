/**
 * Utilitários compartilhados de form-data.
 *
 * @module form-data
 * @author presencia.com.br
 */
/** Monta campos escalares ou repetidos sobre os valores base. */
export function formData(
    fields: Record<string, string | Blob | readonly (string | Blob)[]>,
    base: Record<string, string | Blob | readonly (string | Blob)[]> = {},
): FormData {
    const form = new FormData();
    for (const [key, value] of Object.entries({ ...base, ...fields }))
        for (const item of Array.isArray(value) ? value : [value]) form.append(key, item);
    return form;
}
