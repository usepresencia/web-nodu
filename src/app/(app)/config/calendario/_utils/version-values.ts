/**
 * Textos que o histórico de versões mostra para o expediente e as regras de prazo.
 *
 * @module version-values
 * @author presencia.com.br
 */
import { UNRECOGNIZED_VALUE, usageLabel } from '../../_utils/usage-label';

import { deadlineRuleValueSchema } from '@/lib/api/schemas/deadline-rules';
import { businessHoursSchema } from '@/lib/api/schemas/settings';
import { formatDeadline } from '../../_utils/deadline-labels';
import { ROLE_LABELS } from '../../_utils/role-labels';

/** "08:00 às 18:00" de uma versão do expediente. */
export function formatBusinessHoursValue(value: unknown): string {
    const hours = businessHoursSchema.safeParse(value);
    return hours.success ? `${hours.data.start} às ${hours.data.end}` : UNRECOGNIZED_VALUE;
}

/** Nome, prazo com o papel, e "Em uso" ou "Fora de uso" de uma versão da regra de prazo. */
export function formatDeadlineRuleValue(value: unknown): string {
    const rule = deadlineRuleValueSchema.safeParse(value);
    if (!rule.success) return UNRECOGNIZED_VALUE;
    const { name, offset, unit, role, active } = rule.data;
    return `${name}\n${formatDeadline(offset, unit)}, ${ROLE_LABELS[role]}\n${usageLabel(active)}`;
}
