/**
 * Formulário da regra de prazo: cadastro (com o evento do catálogo) ou edição.
 *
 * @module deadline-rule-form
 * @author presencia.com.br
 */
'use client';

import { FormField } from '../../_components/form-field';
import { fieldAria } from '../../_utils/field-aria';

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
import { USAGE_LABEL } from '../../_utils/usage-label';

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
    const { state, action, pending, errors, kept, checked } = useFormAction(
        rule ? updateDeadlineRuleAction : createDeadlineRuleAction,
    );
    const firstEvent = kept.event?.[0] ?? events[0]?.code ?? '';
    const [chosen, setChosen] = useState<{ value: string; after: typeof state } | null>(null);
    const event = chosen?.after === state ? chosen.value : firstEvent;
    const accepted: readonly DeadlineUnit[] =
        events.find(candidate => candidate.code === (rule?.event ?? event))?.units ??
        (rule ? [rule.unit] : []);
    const active = checked('active', rule?.active ?? false);
    const scope = rule?.id ?? 'new';
    const id = (field: string) => `${scope}-${field}`;

    return (
        <form action={action} className="flex flex-col gap-4">
            {rule && <input type="hidden" name="id" value={rule.id} />}
            {rule && <input type="hidden" name="version" value={rule.version} />}
            <WorkspaceField workspaceId={workspaceId} />
            <ActionFeedback state={state} />
            {!rule && (
                <FormField id={id('event')} field="event" label="Evento" errors={errors}>
                    <Select
                        id={id('event')}
                        name="event"
                        {...fieldAria(errors, 'event', id('event'))}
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
                </FormField>
            )}
            <div className="flex flex-col gap-2">
                <Label htmlFor={id('name')}>Nome</Label>
                <Input
                    id={id('name')}
                    name="name"
                    required
                    defaultValue={kept.name?.[0] ?? rule?.name ?? ''}
                    {...fieldAria(errors, 'name', id('name'))}
                />
                <FieldError field="name" errors={errors} id={`${id('name')}-error`} />
            </div>
            <div className="flex flex-wrap items-start gap-4">
                <FormField
                    id={id('offset')}
                    field="offset"
                    label="Prazo"
                    errors={errors}
                    className="flex flex-col gap-2"
                >
                    <Input
                        id={id('offset')}
                        name="offset"
                        type="number"
                        min={1}
                        max={999}
                        required
                        className="w-28"
                        defaultValue={kept.offset?.[0] ?? rule?.offset ?? ''}
                        {...fieldAria(errors, 'offset', id('offset'))}
                    />
                </FormField>
                <FormField
                    id={id('unit')}
                    field="unit"
                    label="Unidade"
                    errors={errors}
                    className="flex flex-col gap-2"
                >
                    <Select
                        id={id('unit')}
                        name="unit"
                        key={`${rule?.event ?? event}:${rule?.version}:${kept.unit?.[0] ?? ''}`}
                        defaultValue={kept.unit?.[0] ?? rule?.unit}
                        {...fieldAria(errors, 'unit', id('unit'))}
                    >
                        {accepted.map(option => (
                            <option key={option} value={option}>
                                {UNIT_LABELS[option]}
                            </option>
                        ))}
                    </Select>
                </FormField>
                <FormField
                    id={id('role')}
                    field="role"
                    label="Papel responsável"
                    errors={errors}
                    className="flex flex-col gap-2"
                >
                    <Select
                        id={id('role')}
                        name="role"
                        key={`${rule?.version}:${kept.role?.[0] ?? ''}`}
                        defaultValue={kept.role?.[0] ?? rule?.role ?? ROLES[0]}
                        {...fieldAria(errors, 'role', id('role'))}
                    >
                        {ROLES.map(role => (
                            <option key={role} value={role}>
                                {ROLE_LABELS[role]}
                            </option>
                        ))}
                    </Select>
                </FormField>
            </div>
            {rule && (
                <FormField
                    id={id('active')}
                    field="active"
                    label={USAGE_LABEL}
                    errors={errors}
                    className="flex items-center gap-2"
                >
                    <Checkbox
                        id={id('active')}
                        name="active"
                        defaultChecked={active}
                        {...fieldAria(errors, 'active', id('active'))}
                    />
                </FormField>
            )}
            <Button type="submit" disabled={pending} className="self-start">
                {rule ? 'Salvar' : 'Cadastrar regra'}
            </Button>
        </form>
    );
}
