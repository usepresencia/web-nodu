/**
 * Iniciais de um nome, para o avatar.
 *
 * @module initials
 * @author presencia.com.br
 */

/** Primeira letra do primeiro e do último nome, em maiúsculas; vazio para nome vazio. */
export function initials(name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return '';
    const first = words[0][0];
    const last = words.length > 1 ? words[words.length - 1][0] : '';
    return (first + last).toUpperCase();
}
