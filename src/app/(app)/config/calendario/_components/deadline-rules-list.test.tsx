/**
 * Testes da lista de regras de prazo.
 *
 * @module deadline-rules-list.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import type { DeadlineEvent, DeadlineRule } from '@/lib/api/schemas/deadline-rules';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/actions/deadline-rules', () => ({
    createDeadlineRuleAction: vi.fn(),
    updateDeadlineRuleAction: vi.fn(),
    archiveDeadlineRuleAction: vi.fn(),
    unarchiveDeadlineRuleAction: vi.fn(),
}));

const { DeadlineRulesList } = await import('./deadline-rules-list');

const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const events: DeadlineEvent[] = [
    {
        code: 'handoff_new',
        label: 'Passagem nova sem atendimento',
        units: ['business_hours', 'business_days'],
    },
];
const rule: DeadlineRule = {
    id: '3c9d1e2f-4a5b-4c6d-8e7f-901a2b3c4d5e',
    name: 'Primeiro contato',
    event: 'handoff_new',
    eventLabel: 'Passagem nova sem atendimento',
    offset: 2,
    unit: 'business_hours',
    role: 'strategy',
    active: true,
    version: 1,
    archivedAt: null,
    exampleDueAt: '2026-12-18T13:05:00.000Z',
};

describe('DeadlineRulesList', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('mostra evento, prazo, papel e o vencimento de exemplo no horário de São Paulo', () => {
        render(
            <DeadlineRulesList workspaceId={WS} rules={[rule]} events={events} archived={false} />,
        );
        const item = screen.getByRole('listitem', { name: 'Primeiro contato' });
        expect(within(item).getByText('Passagem nova sem atendimento')).toBeTruthy();
        expect(within(item).getByText('2 horas úteis, Estratégico')).toBeTruthy();
        expect(within(item).getByText('Se acontecer agora, vence em 18/12 às 10:05')).toBeTruthy();
        expect(
            within(item).getByRole('button', { name: 'Arquivar Primeiro contato' }),
        ).toBeTruthy();
        expect(within(item).getByText('Editar')).toBeTruthy();
    });

    it('regra fora de uso é indicada', () => {
        render(
            <DeadlineRulesList
                workspaceId={WS}
                rules={[{ ...rule, active: false }]}
                events={events}
                archived={false}
            />,
        );
        expect(screen.getByText('Fora de uso')).toBeTruthy();
    });

    it('nos arquivados só oferece desarquivar, sem edição', () => {
        render(
            <DeadlineRulesList
                workspaceId={WS}
                rules={[{ ...rule, archivedAt: '2026-12-01T00:00:00.000Z' }]}
                events={events}
                archived
            />,
        );
        expect(screen.getByRole('button', { name: 'Desarquivar Primeiro contato' })).toBeTruthy();
        expect(screen.queryByText('Editar')).toBeNull();
    });

    it('sem regras mostra o aviso', () => {
        render(<DeadlineRulesList workspaceId={WS} rules={[]} events={events} archived={false} />);
        expect(screen.getByText('Nenhuma regra de prazo cadastrada.')).toBeTruthy();
    });
});
