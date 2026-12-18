/**
 * Textos que o histórico de versões mostra para a marca e o checklist.
 *
 * @module version-values
 * @author presencia.com.br
 */
import { UNRECOGNIZED_VALUE, usageLabel } from './usage-label';

import { toReal } from '@/lib/_utils/money';
import { productValueSchema } from '@/lib/api/schemas/products';
import { brandSchema, checklistSchema } from '@/lib/api/schemas/settings';
import { checklistText } from './checklist-text';

/** "Agência: ..." e "Contato: ..." de uma versão da marca. */
export function formatBrandValue(value: unknown): string {
    const brand = brandSchema.safeParse(value);
    if (!brand.success) return UNRECOGNIZED_VALUE;
    return `Agência: ${brand.data.agency}\nContato: ${brand.data.contact || 'não informado'}`;
}

/** Uma linha "código | nome" por item de uma versão do checklist. */
export function formatChecklistValue(value: unknown): string {
    const items = checklistSchema.safeParse(value);
    return items.success ? checklistText(items.data) : UNRECOGNIZED_VALUE;
}

/** "Preço: ..." (em reais, ou "Sem preço") e "Em uso" ou "Fora de uso" de uma versão do produto. */
export function formatProductValue(value: unknown): string {
    const product = productValueSchema.safeParse(value);
    if (!product.success) return UNRECOGNIZED_VALUE;
    const { priceCents, active } = product.data;
    return `Preço: ${priceCents === null ? 'Sem preço' : toReal(priceCents)}\n${usageLabel(active)}`;
}
