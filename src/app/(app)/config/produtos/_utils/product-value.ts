/**
 * Textos que o histórico de versões mostra para a marca e o checklist.
 *
 * @module version-values
 * @author presencia.com.br
 */
import { toReal } from '@/lib/_utils/money';
import { productValueSchema } from '@/lib/api/schemas/products';
import { UNRECOGNIZED_VALUE, usageLabel } from '../../_utils/usage-label';
/** Formata o valor do histórico. */
export function formatProductValue(value: unknown): string {
    const product = productValueSchema.safeParse(value);
    if (!product.success) return UNRECOGNIZED_VALUE;
    const { priceCents, active } = product.data;
    return `Preço: ${priceCents === null ? 'Sem preço' : toReal(priceCents)}\n${usageLabel(active)}`;
}
