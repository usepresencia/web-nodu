/**
 * Testes da aba Checklist.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { resolveServerTree } from '@/lib/test/resolve-server-tree';

import { makeMe } from '@/lib/test/make-me';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const requireRoles = vi.fn();
const apiFetch = vi.fn();
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('@/lib/api/client', () => ({ apiFetch }));
vi.mock('@/actions/settings', () => ({
    saveBrandAction: vi.fn(),
    saveChecklistAction: vi.fn(),
    saveBusinessHoursAction: vi.fn(),
}));
vi.mock('@/actions/versions', () => ({ restoreVersionAction: vi.fn() }));

const { default: ChecklistPage } = await import('./page');

const settings = {
    brand: { value: { agency: 'Aurora', contact: '' }, version: 0 },
    publication_checklist: {
        value: [
            { id: 'dominio', name: 'Domínio apontado' },
            { id: 'ssl', name: 'SSL ativo' },
        ],
        version: 4,
    },
    business_hours: { value: { start: '08:00', end: '18:00' }, version: 0 },
};
const history = {
    versions: [
        {
            version: 4,
            value: [{ id: 'ssl', name: 'SSL ativo' }],
            restoredFrom: null,
            createdAt: '2026-12-14T15:30:00.000Z',
            authorName: 'Ana',
        },
        { version: 0, value: null, restoredFrom: null, createdAt: null, authorName: null },
    ],
};

const props = (secao?: string) => ({ searchParams: Promise.resolve({ secao }) });

describe('Aba Checklist', () => {
    beforeEach(() => {
        requireRoles.mockResolvedValue(makeMe(['owner']));
        apiFetch.mockImplementation(async (path: string) =>
            path === '/config' ? settings : history,
        );
    });
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('exige o proprietário e mostra os itens em código | nome', async () => {
        render(await resolveServerTree(await ChecklistPage(props())));
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect((screen.getByLabelText('Itens do checklist') as HTMLTextAreaElement).value).toBe(
            'dominio | Domínio apontado\nssl | SSL ativo',
        );
    });

    it('em ?secao=versoes mostra o histórico do checklist', async () => {
        render(await resolveServerTree(await ChecklistPage(props('versoes'))));
        expect(apiFetch).toHaveBeenCalledWith(
            '/config-versions/config:publication_checklist',
            expect.anything(),
        );
        expect(screen.getByRole('listitem', { name: 'Versão 4' }).textContent).toContain(
            'ssl | SSL ativo',
        );
    });
});
