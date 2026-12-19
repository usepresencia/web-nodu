/**
 * Textos que o histórico de versões mostra para a marca e o checklist.
 *
 * @module version-values
 * @author presencia.com.br
 */
import { brandSchema } from '@/lib/api/schemas/settings';
import { UNRECOGNIZED_VALUE } from '../../_utils/usage-label';
/** Formata o valor do histórico. */
export function formatBrandValue(value: unknown): string {
    const brand = brandSchema.safeParse(value);
    if (!brand.success) return UNRECOGNIZED_VALUE;
    return `Agência: ${brand.data.agency}\nContato: ${brand.data.contact || 'não informado'}`;
}
