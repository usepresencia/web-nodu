/**
 * Subparte Versões: escolhe o expediente ou uma regra e mostra o histórico.
 *
 * @module versions-section
 * @author presencia.com.br
 */
import { apiFetch } from '@/lib/api/client';
import { deadlineRulesSchema } from '@/lib/api/schemas/deadline-rules';
import { versionsSchema } from '@/lib/api/schemas/versions';
import { SubjectPicker, type SubjectOption } from '../../_components/subject-picker';
import { VersionsPanel } from '../../_components/versions-panel';
import { formatBusinessHoursValue, formatDeadlineRuleValue } from '../_utils/version-values';

const HOURS_SUBJECT = 'config:business_hours';
const RULE_PREFIX = 'deadline_rule:';

/** Histórico do assunto de `item` (o expediente por padrão); as regras, em uso e arquivadas, são as outras opções. */
export async function VersionsSection({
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
    const selected = options.find(option => option.subject === item) ?? options[0]!;
    const { versions } = await apiFetch(`/config-versions/${selected.subject}`, versionsSchema);
    return (
        <>
            <h2 className="mb-6 text-xl font-semibold">Versões do calendário</h2>
            <SubjectPicker
                label="Assuntos"
                basePath="/config/calendario"
                options={options}
                selected={selected.subject}
            />
            <VersionsPanel
                subject={selected.subject}
                versions={versions}
                canRestore
                workspaceId={workspaceId}
                formatValue={
                    selected.subject === HOURS_SUBJECT
                        ? formatBusinessHoursValue
                        : formatDeadlineRuleValue
                }
            />
        </>
    );
}
