/**
 * Testes do formulário da regra de prazo.
 *
 * @module deadline-rule-form.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import type { DeadlineEvent, DeadlineRule } from '@/lib/api/schemas/deadline-rules';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const createDeadlineRuleAction = vi.fn();
const updateDeadlineRuleAction = vi.fn();
vi.mock('@/actions/deadline-rules', () => ({ createDeadlineRuleAction, updateDeadlineRuleAction }));

const { DeadlineRuleForm } = await import('./deadline-rule-form');

const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const events: DeadlineEvent[] = [
    {
        code: 'handoff_new',
        label: 'Passagem nova sem atendimento',
        units: ['business_hours', 'business_days'],
    },
    { code: 'sla_review', label: 'Revisão do prazo', units: ['calendar_days'] },
];
const rule: DeadlineRule = {
    id: '3c9d1e2f-4a5b-4c6d-8e7f-901a2b3c4d5e',
    name: 'Passagem',
    event: 'handoff_new',
    eventLabel: 'Passagem nova sem atendimento',
    offset: 2,
    unit: 'business_hours',
    role: 'strategy',
    active: true,
    version: 3,
    archivedAt: null,
    exampleDueAt: '2026-12-18T13:00:00.000Z',
};

const unitOptions = () =>
    within(screen.getByLabelText('Unidade'))
        .getAllByRole('option')
        .map(option => option.textContent);

describe('DeadlineRuleForm (nova regra)', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('a unidade muda com o evento: só as que ele aceita', () => {
        render(<DeadlineRuleForm workspaceId={WS} events={events} />);
        expect(unitOptions()).toEqual(['Horas úteis', 'Dias úteis']);
        fireEvent.change(screen.getByLabelText('Evento'), { target: { value: 'sla_review' } });
        expect(unitOptions()).toEqual(['Dias corridos']);
    });

    it('com o catálogo vazio mostra o formulário sem opções de evento nem de unidade', () => {
        render(<DeadlineRuleForm workspaceId={WS} events={[]} />);
        expect(within(screen.getByLabelText('Evento')).queryAllByRole('option')).toEqual([]);
        expect(within(screen.getByLabelText('Unidade')).queryAllByRole('option')).toEqual([]);
    });

    it('envia o evento, os campos e a empresa', async () => {
        createDeadlineRuleAction.mockResolvedValue({ ok: true, message: 'Regra cadastrada.' });
        render(<DeadlineRuleForm workspaceId={WS} events={events} />);
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Lembrete' } });
        fireEvent.change(screen.getByLabelText('Prazo'), { target: { value: '5' } });
        fireEvent.change(screen.getByLabelText('Unidade'), { target: { value: 'business_days' } });
        fireEvent.change(screen.getByLabelText('Papel responsável'), {
            target: { value: 'sales' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar regra' }));
        expect((await screen.findByRole('status')).textContent).toBe('Regra cadastrada.');
        const sent = createDeadlineRuleAction.mock.calls[0]![1] as FormData;
        expect(Object.fromEntries(sent.entries())).toEqual({
            workspaceId: WS,
            event: 'handoff_new',
            name: 'Lembrete',
            offset: '5',
            unit: 'business_days',
            role: 'sales',
        });
    });

    it('o erro da unidade fica junto do campo e o digitado é mantido', async () => {
        createDeadlineRuleAction.mockResolvedValue({
            ok: false,
            message: 'Este evento não aceita a unidade escolhida.',
            fieldErrors: { unit: ['Este evento não aceita a unidade escolhida.'] },
            values: {
                event: ['handoff_new'],
                name: ['Lembrete'],
                offset: ['5'],
                unit: ['business_days'],
                role: ['sales'],
            },
        });
        render(<DeadlineRuleForm workspaceId={WS} events={events} />);
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Lembrete' } });
        fireEvent.change(screen.getByLabelText('Prazo'), { target: { value: '5' } });
        fireEvent.change(screen.getByLabelText('Unidade'), { target: { value: 'business_days' } });
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar regra' }));
        await screen.findByRole('alert');
        expect(document.getElementById('new-unit-error')).toBeTruthy();
        expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Lembrete');
        expect((screen.getByLabelText('Unidade') as HTMLSelectElement).value).toBe('business_days');
    });
});

describe('DeadlineRuleForm (editar)', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('não deixa trocar o evento, mostra só as unidades dele e os valores da regra', () => {
        render(<DeadlineRuleForm workspaceId={WS} events={events} rule={rule} />);
        expect(screen.queryByLabelText('Evento')).toBeNull();
        expect(unitOptions()).toEqual(['Horas úteis', 'Dias úteis']);
        expect((screen.getByLabelText('Prazo') as HTMLInputElement).value).toBe('2');
        expect((screen.getByLabelText('Papel responsável') as HTMLSelectElement).value).toBe(
            'strategy',
        );
        expect((screen.getByLabelText('Em uso') as HTMLInputElement).checked).toBe(true);
    });

    it('com o evento fora do catálogo mantém a unidade da própria regra', () => {
        render(<DeadlineRuleForm workspaceId={WS} events={[]} rule={rule} />);
        expect(unitOptions()).toEqual(['Horas úteis']);
    });

    it('envia o id e a versão lida, e a versão seguinte depois de salvar', async () => {
        updateDeadlineRuleAction.mockResolvedValue({ ok: true, message: 'Alterações salvas.' });
        const { rerender } = render(
            <DeadlineRuleForm workspaceId={WS} events={events} rule={rule} />,
        );
        fireEvent.change(screen.getByLabelText('Prazo'), { target: { value: '4' } });
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        await screen.findByRole('status');
        const sent = updateDeadlineRuleAction.mock.calls[0]![1] as FormData;
        expect(sent.get('id')).toBe(rule.id);
        expect(sent.get('version')).toBe('3');
        expect(sent.get('active')).toBe('on');

        rerender(
            <DeadlineRuleForm
                workspaceId={WS}
                events={events}
                rule={{ ...rule, offset: 4, version: 4 }}
            />,
        );
        expect(screen.getByRole('status').textContent).toBe('Alterações salvas.');
        expect((screen.getByLabelText('Prazo') as HTMLInputElement).value).toBe('4');
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        await vi.waitFor(() => expect(updateDeadlineRuleAction).toHaveBeenCalledTimes(2));
        expect((updateDeadlineRuleAction.mock.calls[1]![1] as FormData).get('version')).toBe('4');
    });
});

describe('DeadlineRuleForm (valor salvo e evento)', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('depois de salvar, unidade e papel seguem a regra nova', async () => {
        updateDeadlineRuleAction.mockResolvedValue({ ok: true, message: 'Alterações salvas.' });
        const { rerender } = render(
            <DeadlineRuleForm workspaceId={WS} events={events} rule={rule} />,
        );
        fireEvent.change(screen.getByLabelText('Unidade'), { target: { value: 'business_days' } });
        fireEvent.change(screen.getByLabelText('Papel responsável'), {
            target: { value: 'sales' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        await screen.findByRole('status');
        rerender(
            <DeadlineRuleForm
                workspaceId={WS}
                events={events}
                rule={{ ...rule, unit: 'business_days', role: 'sales', version: 4 }}
            />,
        );
        expect((screen.getByLabelText('Unidade') as HTMLSelectElement).value).toBe('business_days');
        expect((screen.getByLabelText('Papel responsável') as HTMLSelectElement).value).toBe(
            'sales',
        );
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        await vi.waitFor(() => expect(updateDeadlineRuleAction).toHaveBeenCalledTimes(2));
        const sent = updateDeadlineRuleAction.mock.calls[1]![1] as FormData;
        expect(sent.get('unit')).toBe('business_days');
        expect(sent.get('role')).toBe('sales');
    });

    it('falha com o segundo evento e depois sucesso: evento e unidades voltam ao primeiro', async () => {
        createDeadlineRuleAction
            .mockResolvedValueOnce({
                ok: false,
                message: 'Revise as informações e tente novamente.',
                fieldErrors: { name: ['Nome inválido.'] },
                values: {
                    event: ['sla_review'],
                    name: ['x'],
                    offset: ['2'],
                    unit: ['calendar_days'],
                    role: ['owner'],
                },
            })
            .mockResolvedValueOnce({ ok: true, message: 'Regra cadastrada.' });
        render(<DeadlineRuleForm workspaceId={WS} events={events} />);
        fireEvent.change(screen.getByLabelText('Evento'), { target: { value: 'sla_review' } });
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'x' } });
        fireEvent.change(screen.getByLabelText('Prazo'), { target: { value: '2' } });
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar regra' }));
        await screen.findByRole('alert');
        expect((screen.getByLabelText('Evento') as HTMLSelectElement).value).toBe('sla_review');
        expect(unitOptions()).toEqual(['Dias corridos']);

        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Lembrete' } });
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar regra' }));
        await screen.findByRole('status');
        expect((screen.getByLabelText('Evento') as HTMLSelectElement).value).toBe('handoff_new');
        expect(unitOptions()).toEqual(['Horas úteis', 'Dias úteis']);
    });
});
