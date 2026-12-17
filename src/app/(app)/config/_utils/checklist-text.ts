/**
 * Texto editável do checklist de publicação.
 *
 * @module checklist-text
 * @author presencia.com.br
 */

/** Escreve os itens como "código | nome", uma linha por item (o formato que a API lê). */
export function checklistText(items: readonly { id: string; name: string }[]): string {
    return items.map(item => `${item.id} | ${item.name}`).join('\n');
}
