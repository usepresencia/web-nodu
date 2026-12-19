/**
 * Subparte Versões: escolhe o expediente ou uma regra e mostra o histórico.
 *
 * @module calendar-versions-section
 * @author presencia.com.br
 */
import { CONFIG_ROUTES } from '@/lib/_utils/navigation/config-routes';

import { apiFetch } from '@/lib/api/client';
import { deadlineRulesSchema } from '@/lib/api/schemas/deadline-rules';
import { type SubjectOption } from '../../_components/subject-picker';
import { VersionsSection } from '../../_components/versions-section';
import { selectedSubject } from '../../_utils/subjects';
import { formatBusinessHoursValue, formatDeadlineRuleValue } from '../_utils/version-values';

const HOURS_SUBJECT = 'config:business_hours';
const RULE_PREFIX = 'deadline_rule:';

/** Histórico do assunto de `item` (o expediente por padrão); as regras, em uso e arquivadas, são as outras opções. */
export async function CalendarVersionsSection({
    workspaceId,
    item,
}: {
    workspaceId: string;
    item: string | undefined;
}) {
    const [{ rules: active }, { rules: archived }] = await Promise.all([
        apiFetch('/deadline-rules?archived=false', deadlineRulesSchema),
        apiFetch('/deadline-rules?archived=true', deadlineRulesSchema),
    ]);
    const options: SubjectOption[] = [
        { subject: HOURS_SUBJECT, label: 'Expediente' },
        ...[...active, ...archived].map(rule => ({
            subject: `${RULE_PREFIX}${rule.id}`,
            label: rule.name,
        })),
    ];
    const selected = selectedSubject(options, item)!;
    return (
        <VersionsSection
            title="Versões do calendário"
            subject={selected.subject}
            workspaceId={workspaceId}
            formatValue={
                selected.subject === HOURS_SUBJECT
                    ? formatBusinessHoursValue
                    : formatDeadlineRuleValue
            }
            picker={{
                label: 'Assuntos',
                basePath: CONFIG_ROUTES.calendar,
                options,
                selected: selected.subject,
            }}
        />
    );
}
