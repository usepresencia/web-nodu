/**
 * Testes da página de acessos de uma pessoa.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const requireRoles = vi.fn();
/** Empresa da sessão em que a página foi aberta. */
const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';

const apiFetch = vi.fn();
const notFound = vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
});
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('@/lib/api/client', () => ({ apiFetch }));
vi.mock('next/navigation', () => ({ notFound }));
vi.mock('@/actions/users', () => ({
    updateUserAccessAction: vi.fn(),
    archiveUserAction: vi.fn(),
}));

const { default: UserAccessPage } = await import('./page');

const ID = '6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d01';
const ana = {
    id: ID,
    email: 'ana@presencia.com.br',
    name: 'Ana',
    roles: ['sales'],
    active: true,
    archivedAt: null,
    hiddenScreens: [],
    identityId: null,
};

describe('Página de acessos de uma pessoa', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('RF-009: exige proprietário e mostra o formulário da pessoa encontrada na lista de ativas', async () => {
        requireRoles.mockResolvedValue({
            roles: ['owner'],
            workspace: { id: WS, name: 'Agência' },
        });
        apiFetch.mockResolvedValue({ users: [ana], activeCount: 1 });
        render(await UserAccessPage({ params: Promise.resolve({ id: ID }) }));
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(apiFetch).toHaveBeenCalledWith('/users?archived=false', expect.anything());
        expect(screen.getByRole('heading', { name: 'Acessos de Ana' })).toBeTruthy();
    });

    it('id que não é UUID vira 404 sem chamar a API', async () => {
        requireRoles.mockResolvedValue({
            roles: ['owner'],
            workspace: { id: WS, name: 'Agência' },
        });
        await expect(UserAccessPage({ params: Promise.resolve({ id: 'abc' }) })).rejects.toThrow(
            'NEXT_NOT_FOUND',
        );
        expect(apiFetch).not.toHaveBeenCalled();
    });

    it('pessoa ausente das ativas (ou arquivada) vira 404', async () => {
        requireRoles.mockResolvedValue({
            roles: ['owner'],
            workspace: { id: WS, name: 'Agência' },
        });
        apiFetch.mockResolvedValue({ users: [], activeCount: 0 });
        await expect(UserAccessPage({ params: Promise.resolve({ id: ID }) })).rejects.toThrow(
            'NEXT_NOT_FOUND',
        );
    });

    it('sem proprietário não chama a API', async () => {
        requireRoles.mockRejectedValue(new Error('NEXT_NOT_FOUND'));
        await expect(UserAccessPage({ params: Promise.resolve({ id: ID }) })).rejects.toThrow();
        expect(apiFetch).not.toHaveBeenCalled();
    });
});
