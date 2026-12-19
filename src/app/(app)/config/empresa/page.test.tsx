/**
 * Testes da aba Empresa.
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

const { default: CompanyPage } = await import('./page');

const settings = {
    brand: {
        value: { agency: 'Clínica Aurora', contact: 'a@x.com' },
        version: 2,
        isDefault: false,
    },
    publication_checklist: { value: [{ id: 'ssl', name: 'SSL' }], version: 0, isDefault: true },
    business_hours: { value: { start: '08:00', end: '18:00' }, version: 0, isDefault: true },
};
const history = {
    versions: [
        {
            version: 2,
            value: { agency: 'Clínica Aurora', contact: 'a@x.com' },
            restoredFrom: null,
            createdAt: '2026-12-14T15:30:00.000Z',
            authorName: 'Ana',
        },
        { version: 0, value: null, restoredFrom: null, createdAt: null, authorName: null },
    ],
};

const props = (secao?: string) => ({ searchParams: Promise.resolve({ secao }) });

describe('Aba Empresa', () => {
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

    it('exige o proprietário e mostra a identidade com a marca efetiva', async () => {
        render(await resolveServerTree(await CompanyPage(props())));
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect((screen.getByLabelText('Nome da agência') as HTMLInputElement).value).toBe(
            'Clínica Aurora',
        );
        expect(apiFetch).not.toHaveBeenCalledWith(
            '/config-versions/config:brand',
            expect.anything(),
        );
    });

    it('marca no padrão: a identidade avisa que segue o nome do login central', async () => {
        apiFetch.mockResolvedValueOnce({
            ...settings,
            brand: { ...settings.brand, version: 0, isDefault: true },
        });
        render(await resolveServerTree(await CompanyPage(props())));
        expect(screen.getByText(/segue o da empresa no login central/)).toBeTruthy();
    });

    it('em ?secao=versoes mostra o histórico da marca, com Restaurar', async () => {
        render(await resolveServerTree(await CompanyPage(props('versoes'))));
        expect(apiFetch).toHaveBeenCalledWith('/config-versions/config:brand', expect.anything());
        expect(screen.getByRole('listitem', { name: 'Padrão' })).toBeTruthy();
        expect(screen.getByRole('listitem', { name: 'Versão 2' }).textContent).toContain(
            'Agência: Clínica Aurora',
        );
        expect(screen.queryByLabelText('Nome da agência')).toBeNull();
    });
});
