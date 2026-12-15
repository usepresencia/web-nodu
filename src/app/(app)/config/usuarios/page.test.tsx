/**
 * Testes da tela de usuários e acessos.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const requireRoles = vi.fn();
const apiFetch = vi.fn();
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('@/lib/api/client', () => ({ apiFetch }));
vi.mock('@/actions/users', () => ({ registerUserAction: vi.fn() }));
const notice = vi.fn();
vi.mock('./_components/restored-notice', () => ({
    RestoredNotice: (props: { show: boolean }) => {
        notice(props);
        return <p role="status" />;
    },
}));

const { default: UsersPage } = await import('./page');

const props = (restaurada?: string) => ({
    searchParams: Promise.resolve({ restaurada }),
});

const user = (id: string, name: string, extra: Record<string, unknown> = {}) => ({
    id,
    email: `${name.toLowerCase()}@presencia.com.br`,
    name,
    roles: ['sales'],
    active: true,
    archivedAt: null,
    hiddenScreens: [],
    pending: false,
    ...extra,
});

describe('Tela de usuários e acessos', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('o total de ativas usa o singular para uma pessoa e o plural para as demais', async () => {
        requireRoles.mockResolvedValue({});
        apiFetch.mockResolvedValue({ users: [], activeCount: 1 });
        const { unmount } = render(await UsersPage(props()));
        expect(screen.getByText('1 pessoa ativa')).toBeTruthy();
        unmount();
        apiFetch.mockResolvedValue({ users: [], activeCount: 0 });
        render(await UsersPage(props()));
        expect(screen.getByText('0 pessoas ativas')).toBeTruthy();
    });

    it('RF-010: lista na ordem da API (por nome) com o total de ativas e a legenda', async () => {
        requireRoles.mockResolvedValue({});
        apiFetch.mockResolvedValue({
            users: [
                user('6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d01', 'Ana', { roles: ['admin', 'sales'] }),
                user('6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d02', 'Caio', { pending: true }),
                user('6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d03', 'Davi', { active: false }),
            ],
            activeCount: 2,
        });
        render(await UsersPage(props()));
        expect(requireRoles).toHaveBeenCalledWith('admin');
        expect(apiFetch).toHaveBeenCalledWith('/users?archived=false', expect.anything());
        expect(screen.getByRole('heading', { name: 'Usuários e acessos' })).toBeTruthy();
        expect(screen.getByText('2 pessoas ativas')).toBeTruthy();
        const legend = within(screen.getByLabelText('Legenda dos papéis'));
        for (const label of ['Administrador', 'Comercial', 'Estratégico', 'Tráfego pago']) {
            expect(legend.getByText(label)).toBeTruthy();
        }
        const links = screen.getAllByRole('link', { name: /@presencia/ });
        expect(links.map(l => l.getAttribute('href'))).toEqual([
            '/config/usuarios/6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d01',
            '/config/usuarios/6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d02',
            '/config/usuarios/6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d03',
        ]);
        expect(screen.getByText('Aguardando primeiro acesso')).toBeTruthy();
        expect(screen.getByText('Inativa')).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Pessoas arquivadas' }).getAttribute('href')).toBe(
            '/config/usuarios/arquivadas',
        );
    });

    it('sales não vê a tela (404)', async () => {
        requireRoles.mockRejectedValue(new Error('NEXT_NOT_FOUND'));
        await expect(UsersPage(props())).rejects.toThrow('NEXT_NOT_FOUND');
        expect(apiFetch).not.toHaveBeenCalled();
    });

    it('RF-061: a página entrega a região de status e o pedido do aviso ao componente', async () => {
        requireRoles.mockResolvedValue({});
        apiFetch.mockResolvedValue({ users: [], activeCount: 0 });
        render(await UsersPage(props('1')));
        expect(screen.getByRole('status').textContent).toBe('');
        expect(notice).toHaveBeenLastCalledWith({ show: true });
        cleanup();
        render(await UsersPage(props()));
        expect(notice).toHaveBeenLastCalledWith({ show: false });
    });
});
