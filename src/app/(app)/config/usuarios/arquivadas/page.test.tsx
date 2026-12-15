/**
 * Testes da página de pessoas arquivadas.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const requireRoles = vi.fn();
const apiFetch = vi.fn();
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('@/lib/api/client', () => ({ apiFetch }));
vi.mock('@/actions/users', () => ({ restoreUserAction: vi.fn() }));

const { default: ArchivedPage } = await import('./page');

const archived = (id: string, name: string) => ({
    id,
    email: `${name.toLowerCase()}@presencia.com.br`,
    name,
    roles: ['sales'],
    active: false,
    archivedAt: '2026-12-01T10:00:00.000Z',
    hiddenScreens: [],
    identityId: null,
});

describe('Página de pessoas arquivadas', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('RF-061: arquivadas lista quem foi arquivado e restaura', async () => {
        requireRoles.mockResolvedValue({});
        apiFetch.mockResolvedValue({
            users: [
                archived('6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d01', 'Ana'),
                archived('6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d02', 'Caio'),
            ],
            activeCount: 0,
        });
        render(await ArchivedPage());
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(apiFetch).toHaveBeenCalledWith('/users?archived=true', expect.anything());
        expect(screen.getByText('Ana')).toBeTruthy();
        expect(screen.getByText('caio@presencia.com.br')).toBeTruthy();
        expect(screen.getAllByRole('button', { name: 'Restaurar' })).toHaveLength(2);
        expect(
            screen.getByText('Restaurar devolve a pessoa à equipe com o acesso à NODU liberado.'),
        ).toBeTruthy();
    });

    it('sem arquivadas mostra o estado vazio', async () => {
        requireRoles.mockResolvedValue({});
        apiFetch.mockResolvedValue({ users: [], activeCount: 0 });
        render(await ArchivedPage());
        expect(screen.getByText('Nenhuma pessoa arquivada.')).toBeTruthy();
    });
});
