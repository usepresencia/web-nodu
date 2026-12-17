/**
 * Textos que o histórico de versões mostra para a marca e o checklist.
 *
 * @module version-values
 * @author presencia.com.br
 */
import { brandSchema, checklistSchema } from '@/lib/api/schemas/settings';
import { checklistText } from './checklist-text';

const UNRECOGNIZED = 'Valor não reconhecido.';

/** "Agência: ..." e "Contato: ..." de uma versão da marca. */
export function formatBrandValue(value: unknown): string {
    const brand = brandSchema.safeParse(value);
    if (!brand.success) return UNRECOGNIZED;
    return `Agência: ${brand.data.agency}\nContato: ${brand.data.contact || 'não informado'}`;
}

/** Uma linha "código | nome" por item de uma versão do checklist. */
export function formatChecklistValue(value: unknown): string {
    const items = checklistSchema.safeParse(value);
    return items.success ? checklistText(items.data) : UNRECOGNIZED;
}
