/**
 * Formulário da regra de prazo: cadastro (com o evento do catálogo) ou edição.
 *
 * @module deadline-rule-form
 * @author presencia.com.br
 */
'use client';

import { createDeadlineRuleAction, updateDeadlineRuleAction } from '@/actions/deadline-rules';
import { Button } from '@/lib/_components/ui/button';
import { Checkbox } from '@/lib/_components/ui/checkbox';
import { Input } from '@/lib/_components/ui/input';
import { Label } from '@/lib/_components/ui/label';
import { Select } from '@/lib/_components/ui/select';
import type { DeadlineEvent, DeadlineRule, DeadlineUnit } from '@/lib/api/schemas/deadline-rules';
import { useState } from 'react';
import { ActionFeedback } from '../../_components/action-feedback';
import { FieldError } from '../../_components/field-error';
import { WorkspaceField } from '../../_components/workspace-field';
import { useFormAction } from '../../_hooks/use-form-action';
import { UNIT_LABELS } from '../../_utils/deadline-labels';
import { ROLE_LABELS, ROLES } from '../../_utils/role-labels';

/**
 * Sem `rule`, cadastra uma regra para o evento escolhido; com ela, edita nome, prazo, unidade,
 * papel e uso (o evento não muda). A unidade oferece só as que o evento aceita (o servidor valida de
 * qualquer forma). `events` é o catálogo; `workspaceId`, a empresa da sessão.
 */
export function DeadlineRuleForm({
    workspaceId,
    events,
    rule,
}: {
    workspaceId: string;
    events: readonly DeadlineEvent[];
    rule?: DeadlineRule;
}) {
    const { state, action, pending, errors, kept } = useFormAction(
        rule ? updateDeadlineRuleAction : createDeadlineRuleAction,
    );
    const firstEvent = kept.event?.[0] ?? events[0]?.code ?? '';
    const [chosen, setChosen] = useState<{ value: string; after: typeof state } | null>(null);
    const event = chosen?.after === state ? chosen.value : firstEvent;
    const accepted: readonly DeadlineUnit[] =
        events.find(candidate => candidate.code === (rule?.event ?? event))?.units ??
        (rule ? [rule.unit] : []);
    const active = state?.ok === false && state.values ? 'active' in kept : rule?.active;
    const scope = rule?.id ?? 'new';
    const id = (field: string) => `${scope}-${field}`;
    const describedBy = (field: string) => (errors[field]?.[0] ? `${id(field)}-error` : undefined);

    return (
        <form action={action} className="flex flex-col gap-4">
            {rule && <input type="hidden" name="id" value={rule.id} />}
            {rule && <input type="hidden" name="version" value={rule.version} />}
            <WorkspaceField workspaceId={workspaceId} />
            <ActionFeedback state={state} />
            {!rule && (
                <div className="flex flex-col gap-2">
                    <Label htmlFor={id('event')}>Evento</Label>
                    <Select
                        id={id('event')}
                        name="event"
                        key={firstEvent}
                        defaultValue={firstEvent}
                        onChange={changed =>
                            setChosen({ value: changed.target.value, after: state })
                        }
                    >
                        {events.map(option => (
                            <option key={option.code} value={option.code}>
                                {option.label}
                            </option>
                        ))}
                    </Select>
                </div>
            )}
            <div className="flex flex-col gap-2">
                <Label htmlFor={id('name')}>Nome</Label>
                <Input
                    id={id('name')}
                    name="name"
                    required
                    defaultValue={kept.name?.[0] ?? rule?.name ?? ''}
                    aria-invalid={!!errors.name}
                    aria-describedby={describedBy('name')}
                />
                <FieldError field="name" errors={errors} id={`${id('name')}-error`} />
            </div>
            <div className="flex flex-wrap items-start gap-4">
                <div className="flex flex-col gap-2">
                    <Label htmlFor={id('offset')}>Prazo</Label>
                    <Input
                        id={id('offset')}
                        name="offset"
                        type="number"
                        min={1}
                        max={999}
                        required
                        className="w-28"
                        defaultValue={kept.offset?.[0] ?? rule?.offset ?? ''}
                        aria-invalid={!!errors.offset}
                        aria-describedby={describedBy('offset')}
                    />
                    <FieldError field="offset" errors={errors} id={`${id('offset')}-error`} />
                </div>
                <div className="flex flex-col gap-2">
                    <Label htmlFor={id('unit')}>Unidade</Label>
                    <Select
                        id={id('unit')}
                        name="unit"
                        key={`${rule?.event ?? event}:${rule?.version}:${kept.unit?.[0] ?? ''}`}
                        defaultValue={kept.unit?.[0] ?? rule?.unit}
                        aria-invalid={!!errors.unit}
                        aria-describedby={describedBy('unit')}
                    >
                        {accepted.map(option => (
                            <option key={option} value={option}>
                                {UNIT_LABELS[option]}
                            </option>
                        ))}
                    </Select>
                    <FieldError field="unit" errors={errors} id={`${id('unit')}-error`} />
                </div>
                <div className="flex flex-col gap-2">
                    <Label htmlFor={id('role')}>Papel responsável</Label>
                    <Select
                        id={id('role')}
                        name="role"
                        key={`${rule?.version}:${kept.role?.[0] ?? ''}`}
                        defaultValue={kept.role?.[0] ?? rule?.role ?? ROLES[0]}
                        aria-invalid={!!errors.role}
                        aria-describedby={describedBy('role')}
                    >
                        {ROLES.map(role => (
                            <option key={role} value={role}>
                                {ROLE_LABELS[role]}
                            </option>
                        ))}
                    </Select>
                    <FieldError field="role" errors={errors} id={`${id('role')}-error`} />
                </div>
            </div>
            {rule && (
                <div className="flex items-center gap-2">
                    <Checkbox id={id('active')} name="active" defaultChecked={active} />
                    <Label htmlFor={id('active')}>Em uso</Label>
                </div>
            )}
            <Button type="submit" disabled={pending} className="self-start">
                {rule ? 'Salvar' : 'Cadastrar regra'}
            </Button>
        </form>
    );
}
