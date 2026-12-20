/**
 * Utilitários compartilhados de usage-label.
 *
 * @module usage-label
 * @author presencia.com.br
 */
/** Rótulo de item em uso. */
export const USAGE_LABEL = 'Em uso';
/** Rótulo de valor fora do contrato. */
export const UNRECOGNIZED_VALUE = 'Valor não reconhecido.';
/** Rótulo da situação de uso. */
export function usageLabel(active: boolean): string {
    return active ? USAGE_LABEL : 'Fora de uso';
}
