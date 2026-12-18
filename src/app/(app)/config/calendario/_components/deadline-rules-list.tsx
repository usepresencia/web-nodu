/**
 * Lista das regras de prazo, com o vencimento de exemplo, a edição e o arquivamento.
 *
 * @module deadline-rules-list
 * @author presencia.com.br
 */
import { archiveDeadlineRuleAction, unarchiveDeadlineRuleAction } from '@/actions/deadline-rules';
import type { DeadlineEvent, DeadlineRule } from '@/lib/api/schemas/deadline-rules';
import { ArchiveToggle } from '../../_components/archive-toggle';
import { formatDeadline } from '../../_utils/deadline-labels';
import { formatShortDateTime } from '../../_utils/format-date';
import { ROLE_LABELS } from '../../_utils/role-labels';
import { DeadlineRuleForm } from './deadline-rule-form';

/**
 * Um item por regra: evento, prazo ("2 horas úteis"), papel e quando venceria se o evento
 * acontecesse agora (o `exampleDueAt` da API). Em `archived`, só desarquivar; senão, editar e
 * arquivar. `events` é o catálogo; `workspaceId`, a empresa da sessão.
 */
export function DeadlineRulesList({
    workspaceId,
    rules,
    events,
    archived,
}: {
    workspaceId: string;
    rules: readonly DeadlineRule[];
    events: readonly DeadlineEvent[];
    archived: boolean;
}) {
    if (rules.length === 0) {
        return (
            <p className="text-muted-foreground text-sm">
                {archived
                    ? 'Nenhuma regra de prazo arquivada.'
                    : 'Nenhuma regra de prazo cadastrada.'}
            </p>
        );
    }
    return (
        <ul className="flex flex-col gap-3">
            {rules.map(rule => (
                <li
                    key={rule.id}
                    aria-label={rule.name}
                    className="bg-card flex flex-col gap-3 rounded-lg border p-4"
                >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-col gap-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-semibold">{rule.name}</h3>
                                {!rule.active && (
                                    <span className="bg-secondary rounded-full px-2 py-0.5 text-xs">
                                        Fora de uso
                                    </span>
                                )}
                            </div>
                            <p className="text-muted-foreground text-sm">{rule.eventLabel}</p>
                            <p className="text-sm">{`${formatDeadline(rule.offset, rule.unit)}, ${ROLE_LABELS[rule.role]}`}</p>
                            {!archived && (
                                <p className="text-muted-foreground text-sm">{`Se acontecer agora, vence em ${formatShortDateTime(rule.exampleDueAt)}`}</p>
                            )}
                        </div>
                        <ArchiveToggle
                            action={
                                archived ? unarchiveDeadlineRuleAction : archiveDeadlineRuleAction
                            }
                            id={rule.id}
                            name={rule.name}
                            workspaceId={workspaceId}
                            archived={archived}
                        />
                    </div>
                    {!archived && (
                        <details className="flex flex-col gap-3">
                            <summary className="text-primary focus-visible:ring-ring w-fit cursor-pointer rounded-md px-1 text-sm font-medium focus-visible:ring-2 focus-visible:outline-none">
                                Editar
                            </summary>
                            <div className="mt-3">
                                <DeadlineRuleForm
                                    workspaceId={workspaceId}
                                    events={events}
                                    rule={rule}
                                />
                            </div>
                        </details>
                    )}
                </li>
            ))}
        </ul>
    );
}
