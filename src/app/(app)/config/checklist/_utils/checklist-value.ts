/**
 * Textos que o histórico de versões mostra para a marca e o checklist.
 *
 * @module version-values
 * @author presencia.com.br
 */
import { checklistSchema } from '@/lib/api/schemas/settings';
import { UNRECOGNIZED_VALUE } from '../../_utils/usage-label';
import { checklistText } from './checklist-text';
/** Formata o valor do histórico. */
export function formatChecklistValue(value: unknown): string {
    const items = checklistSchema.safeParse(value);
    return items.success ? checklistText(items.data) : UNRECOGNIZED_VALUE;
}
