/**
 * Subparte Regras de prazo: lista (em uso ou arquivadas) e formulário de nova regra.
 *
 * @module deadline-rules-section
 * @author presencia.com.br
 */
import { CONFIG_ROUTES } from '@/lib/_utils/navigation/config-routes';
import { SectionTitle } from '../../_components/section-title';

import { apiFetch } from '@/lib/api/client';
import { deadlineEventsSchema, deadlineRulesSchema } from '@/lib/api/schemas/deadline-rules';
import Link from 'next/link';
import { DeadlineRuleForm } from './deadline-rule-form';
import { DeadlineRulesList } from './deadline-rules-list';

const RULES_HREF = `${CONFIG_ROUTES.calendar}?secao=regras-de-prazo`;

/** Regras em uso, ou as arquivadas com `archived`, e o catálogo de eventos. */
export async function DeadlineRulesSection({
    workspaceId,
    archived,
}: {
    workspaceId: string;
    archived: boolean;
}) {
    const [{ rules }, { events }] = await Promise.all([
        apiFetch(`/deadline-rules?archived=${archived}`, deadlineRulesSchema),
        apiFetch('/deadline-rules/events', deadlineEventsSchema),
    ]);
    return (
        <>
            <SectionTitle className="mb-6 text-xl font-semibold">
                {archived ? 'Regras de prazo arquivadas' : 'Regras de prazo'}
            </SectionTitle>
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
        </>
    );
}
