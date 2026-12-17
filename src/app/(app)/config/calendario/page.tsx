/**
 * Aba Calendário: feriados, expediente, regras de prazo e o histórico de versões.
 *
 * @module page
 * @author presencia.com.br
 */
import { apiFetch } from '@/lib/api/client';
import { deadlineEventsSchema, deadlineRulesSchema } from '@/lib/api/schemas/deadline-rules';
import { holidaysSchema } from '@/lib/api/schemas/holidays';
import { settingsSchema } from '@/lib/api/schemas/settings';
import { versionsSchema } from '@/lib/api/schemas/versions';
import { requireRoles } from '@/lib/auth/require-roles';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ConfigPage } from '../_components/config-page';
import { SubjectPicker, type SubjectOption } from '../_components/subject-picker';
import { VersionsPanel } from '../_components/versions-panel';
import { BusinessHoursForm } from './_components/business-hours-form';
import { DeadlineRuleForm } from './_components/deadline-rule-form';
import { DeadlineRulesList } from './_components/deadline-rules-list';
import { HolidayForm } from './_components/holiday-form';
import { HolidaysFilter } from './_components/holidays-filter';
import { HolidaysList } from './_components/holidays-list';
import { formatBusinessHoursValue, formatDeadlineRuleValue } from './_utils/version-values';
import { holidayYear, yearOptions } from './_utils/years';

export const metadata: Metadata = { title: 'Calendário' };

const HOURS_SUBJECT = 'config:business_hours';
const RULE_PREFIX = 'deadline_rule:';
const RULES_HREF = '/config/calendario?secao=regras-de-prazo';

type Params = { secao?: string; ano?: string; arquivados?: string; item?: string };

/** Mostra a subparte de `?secao=` (Feriados por padrão); `?ano=` e `?arquivados=1` filtram feriados e regras. */
export default async function CalendarPage({ searchParams }: { searchParams: Promise<Params> }) {
    const me = await requireRoles('owner');
    const { secao, ano, arquivados, item } = await searchParams;
    const workspaceId = me.workspace.id;
    const archived = arquivados === '1';

    if (secao === 'expediente') {
        const { business_hours: hours } = await apiFetch('/config', settingsSchema);
        return (
            <ConfigPage me={me} tab="calendario" section="expediente">
                <h2 className="mb-6 text-xl font-semibold">Expediente</h2>
                <BusinessHoursForm
                    workspaceId={workspaceId}
                    hours={hours.value}
                    version={hours.version}
                />
            </ConfigPage>
        );
    }

    if (secao === 'regras-de-prazo') {
        const [{ rules }, { events }] = await Promise.all([
            apiFetch(`/deadline-rules?archived=${archived}`, deadlineRulesSchema),
            apiFetch('/deadline-rules/events', deadlineEventsSchema),
        ]);
        return (
            <ConfigPage me={me} tab="calendario" section="regras-de-prazo">
                <h2 className="mb-6 text-xl font-semibold">
                    {archived ? 'Regras de prazo arquivadas' : 'Regras de prazo'}
                </h2>
                <div className="flex max-w-2xl flex-col gap-6">
                    <Link
                        href={archived ? RULES_HREF : `${RULES_HREF}&arquivados=1`}
                        className="text-primary w-fit text-sm font-medium"
                    >
                        {archived ? 'Ver regras em uso' : 'Ver arquivadas'}
                    </Link>
                    <DeadlineRulesList
                        workspaceId={workspaceId}
                        rules={rules}
                        events={events}
                        archived={archived}
                    />
                    {!archived && (
                        <section className="bg-card rounded-lg border p-4">
                            <h3 className="mb-4 font-semibold">Nova regra</h3>
                            <DeadlineRuleForm workspaceId={workspaceId} events={events} />
                        </section>
                    )}
                </div>
            </ConfigPage>
        );
    }

    if (secao === 'versoes') {
        const [{ rules: active }, { rules: archivedRules }] = await Promise.all([
            apiFetch('/deadline-rules?archived=false', deadlineRulesSchema),
            apiFetch('/deadline-rules?archived=true', deadlineRulesSchema),
        ]);
        const options: SubjectOption[] = [
            { subject: HOURS_SUBJECT, label: 'Expediente' },
            ...[...active, ...archivedRules].map(rule => ({
                subject: `${RULE_PREFIX}${rule.id}`,
                label: rule.name,
            })),
        ];
        const selected = options.find(option => option.subject === item) ?? options[0]!;
        const { versions } = await apiFetch(`/config-versions/${selected.subject}`, versionsSchema);
        return (
            <ConfigPage me={me} tab="calendario" section="versoes">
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
            </ConfigPage>
        );
    }

    const now = new Date();
    const year = holidayYear(ano, now);
    const { holidays } = await apiFetch(
        `/holidays?year=${year}&archived=${archived}`,
        holidaysSchema,
    );
    return (
        <ConfigPage me={me} tab="calendario" section="feriados">
            <h2 className="mb-6 text-xl font-semibold">Feriados de {year}</h2>
            <div className="max-w-3xl">
                <HolidaysFilter years={yearOptions(now, year)} year={year} archived={archived} />
                {!archived && (
                    <section className="bg-card mb-6 rounded-lg border p-4">
                        <h3 className="mb-4 font-semibold">Novo feriado da empresa</h3>
                        <HolidayForm workspaceId={workspaceId} />
                    </section>
                )}
                <HolidaysList workspaceId={workspaceId} holidays={holidays} archived={archived} />
            </div>
        </ConfigPage>
    );
}
