/**
 * Testes da aba Calendário.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { makeMe } from '@/lib/test/make-me';
import { resolveServerTree } from '@/lib/test/resolve-server-tree';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const requireRoles = vi.fn();
const apiFetch = vi.fn();
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('@/lib/api/client', () => ({ apiFetch }));
vi.mock('@/actions/holidays', () => ({
    createHolidayAction: vi.fn(),
    renameHolidayAction: vi.fn(),
    archiveHolidayAction: vi.fn(),
    unarchiveHolidayAction: vi.fn(),
}));
vi.mock('@/actions/deadline-rules', () => ({
    createDeadlineRuleAction: vi.fn(),
    updateDeadlineRuleAction: vi.fn(),
    archiveDeadlineRuleAction: vi.fn(),
    unarchiveDeadlineRuleAction: vi.fn(),
}));
vi.mock('@/actions/settings', () => ({
    saveBrandAction: vi.fn(),
    saveChecklistAction: vi.fn(),
    saveBusinessHoursAction: vi.fn(),
}));
vi.mock('@/actions/versions', () => ({ restoreVersionAction: vi.fn() }));

const { default: CalendarPage } = await import('./page');

const RULE_ID = '3c9d1e2f-4a5b-4c6d-8e7f-901a2b3c4d5e';
const rule = {
    id: RULE_ID,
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
const responses: Record<string, unknown> = {
    '/holidays?year=2026&archived=false': {
        holidays: [
            {
                id: null,
                date: '2026-01-01',
                name: 'Confraternização Universal',
                national: true,
                archivedAt: null,
            },
            {
                id: 'a',
                date: '2026-03-19',
                name: 'Aniversário da cidade',
                national: false,
                archivedAt: null,
            },
        ],
    },
    '/holidays?year=2027&archived=false': { holidays: [] },
    '/holidays?year=2026&archived=true': { holidays: [] },
    '/config': {
        brand: { value: { agency: 'A', contact: '' }, version: 0 },
        publication_checklist: { value: [{ id: 'a', name: 'A' }], version: 0 },
        business_hours: { value: { start: '09:00', end: '17:00' }, version: 2 },
    },
    '/deadline-rules?archived=false': { rules: [rule] },
    '/deadline-rules?archived=true': { rules: [] },
    '/deadline-rules/events': {
        events: [
            {
                code: 'handoff_new',
                label: 'Passagem nova sem atendimento',
                units: ['business_hours'],
            },
        ],
    },
};
const history = {
    versions: [
        {
            version: 2,
            value: { start: '09:00', end: '17:00' },
            restoredFrom: null,
            createdAt: '2026-12-14T15:30:00.000Z',
            authorName: 'Ana',
        },
        { version: 0, value: null, restoredFrom: null, createdAt: null, authorName: null },
    ],
};

const renderPage = async (params: Record<string, string> = {}) =>
    render(await resolveServerTree(await CalendarPage(props(params))));
const props = (params: Record<string, string> = {}) => ({ searchParams: Promise.resolve(params) });

describe('Aba Calendário', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-12-17T15:00:00.000Z'));
        requireRoles.mockResolvedValue(makeMe(['owner']));
        apiFetch.mockImplementation(async (path: string) =>
            path.startsWith('/config-versions/') ? history : responses[path],
        );
    });
    afterEach(() => {
        vi.useRealTimers();
        cleanup();
        vi.clearAllMocks();
    });

    it('exige o proprietário e mostra os feriados do ano atual, com os nacionais sem ações', async () => {
        await renderPage();
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(apiFetch).toHaveBeenCalledWith(
            '/holidays?year=2026&archived=false',
            expect.anything(),
        );
        expect(screen.getByRole('heading', { name: 'Feriados de 2026' })).toBeTruthy();
        const years = (screen.getByLabelText('Ano') as HTMLSelectElement).options;
        expect([...years].map(option => option.value)).toEqual(['2026', '2027']);
        expect(screen.getByText('Nacional')).toBeTruthy();
        expect(screen.getAllByRole('button', { name: /^Arquivar / })).toHaveLength(1);
    });

    it('?ano= escolhe o ano e ?arquivados=1 pede os arquivados', async () => {
        await renderPage({ ano: '2027' });
        expect(apiFetch).toHaveBeenCalledWith(
            '/holidays?year=2027&archived=false',
            expect.anything(),
        );
        cleanup();
        await renderPage({ arquivados: '1' });
        expect(apiFetch).toHaveBeenCalledWith(
            '/holidays?year=2026&archived=true',
            expect.anything(),
        );
    });

    it('?secao=expediente mostra o expediente lido da configuração', async () => {
        await renderPage({ secao: 'expediente' });
        expect((screen.getByLabelText('Início') as HTMLInputElement).value).toBe('09:00');
        expect((screen.getByLabelText('Fim') as HTMLInputElement).value).toBe('17:00');
    });

    it('?secao=regras-de-prazo mostra as regras com o vencimento de exemplo e o formulário de nova regra', async () => {
        await renderPage({ secao: 'regras-de-prazo' });
        expect(apiFetch).toHaveBeenCalledWith('/deadline-rules?archived=false', expect.anything());
        expect(apiFetch).toHaveBeenCalledWith('/deadline-rules/events', expect.anything());
        expect(screen.getByText('Se acontecer agora, vence em 18/12 às 10:05')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Cadastrar regra' })).toBeTruthy();
    });

    it('?secao=regras-de-prazo&arquivados=1 lista as arquivadas e esconde o formulário de nova regra', async () => {
        await renderPage({ secao: 'regras-de-prazo', arquivados: '1' });
        expect(apiFetch).toHaveBeenCalledWith('/deadline-rules?archived=true', expect.anything());
        expect(screen.queryByRole('button', { name: 'Cadastrar regra' })).toBeNull();
    });

    it('em ?secao=versoes escolhe entre o expediente e as regras, e começa pelo expediente', async () => {
        await renderPage({ secao: 'versoes' });
        expect(apiFetch).toHaveBeenCalledWith(
            '/config-versions/config:business_hours',
            expect.anything(),
        );
        expect(screen.getByRole('link', { name: 'Expediente' }).getAttribute('aria-current')).toBe(
            'page',
        );
        expect(screen.getByRole('link', { name: 'Primeiro contato' })).toBeTruthy();
        expect(screen.getByRole('listitem', { name: 'Versão 2' }).textContent).toContain(
            '09:00 às 17:00',
        );
    });

    it('em ?secao=versoes&item=deadline_rule:<id> mostra o histórico da regra', async () => {
        await renderPage({ secao: 'versoes', item: `deadline_rule:${RULE_ID}` });
        expect(apiFetch).toHaveBeenCalledWith(
            `/config-versions/deadline_rule:${RULE_ID}`,
            expect.anything(),
        );
        expect(
            screen.getByRole('link', { name: 'Primeiro contato' }).getAttribute('aria-current'),
        ).toBe('page');
    });
});
