/**
 * Testes da tela de usuários e acessos.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const requireRoles = vi.fn();
/** Empresa da sessão em que a página foi aberta. */
const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';

const apiFetch = vi.fn();
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('@/lib/correlation', () => ({ currentCorrelationId: async () => 'corr-usuarios' }));
vi.mock('@/lib/api/client', () => ({ apiFetch }));
const listMembers = vi.fn();
const accessManagement = vi.fn(() => ({ listMembers }));
vi.mock('@/lib/auth/access-management', () => ({
    accessManagement,
    AUTH_UNAVAILABLE_MESSAGE: 'Não foi possível falar com o login central. Tente de novo.',
}));
vi.mock('@/lib/auth/current-session', () => ({ accessToken: async () => 'tok' }));
vi.mock('@/actions/invitations', () => ({
    inviteUserAction: vi.fn(),
    resendInvitationAction: vi.fn(),
    cancelInvitationAction: vi.fn(),
}));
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
    identityId: null,
    ...extra,
});

const NOW = new Date('2026-12-15T12:00:00Z');
const invitation = (id: string, email: string, extra: Record<string, unknown> = {}) => ({
    id,
    workspaceId: 'agencia',
    productId: 'nodu',
    email,
    name: email.split('@')[0],
    role: 'sales',
    status: 'pending',
    expiresAt: '2026-12-18T12:00:00.000Z',
    expired: false,
    lastSentAt: '2026-12-15T11:00:00.000Z',
    invitedByIdentityId: null,
    ...extra,
});

describe('Tela de usuários e acessos', () => {
    beforeEach(() => {
        vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
        listMembers.mockResolvedValue({ members: [], invitations: [] });
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
        vi.clearAllMocks();
        vi.useRealTimers();
    });

    it('o total de ativas usa o singular para uma pessoa e o plural para as demais', async () => {
        requireRoles.mockResolvedValue({
            roles: ['owner'],
            workspace: { id: WS, name: 'Agência' },
        });
        apiFetch.mockResolvedValue({ users: [], activeCount: 1 });
        const { unmount } = render(await UsersPage(props()));
        expect(screen.getByText('1 pessoa ativa')).toBeTruthy();
        unmount();
        apiFetch.mockResolvedValue({ users: [], activeCount: 0 });
        render(await UsersPage(props()));
        expect(screen.getByText('0 pessoas ativas')).toBeTruthy();
    });

    it('RF-010: lista na ordem da API (por nome) com o total de ativas e a legenda', async () => {
        requireRoles.mockResolvedValue({
            roles: ['owner'],
            workspace: { id: WS, name: 'Agência' },
        });
        apiFetch.mockResolvedValue({
            users: [
                user('6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d01', 'Ana', { roles: ['owner', 'sales'] }),
                user('6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d02', 'Caio'),
                user('6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d03', 'Davi', { active: false }),
            ],
            activeCount: 2,
        });
        render(await UsersPage(props()));
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(apiFetch).toHaveBeenCalledWith('/users?archived=false', expect.anything());
        expect(screen.getByRole('heading', { name: 'Usuários e acessos' })).toBeTruthy();
        expect(screen.getByText('2 pessoas ativas')).toBeTruthy();
        const legend = within(screen.getByLabelText('Legenda dos papéis'));
        for (const label of ['Proprietário', 'Comercial', 'Estratégico', 'Tráfego pago']) {
            expect(legend.getByText(label)).toBeTruthy();
        }
        const links = screen.getAllByRole('link', { name: /@presencia/ });
        expect(links.map(l => l.getAttribute('href'))).toEqual([
            '/config/usuarios/6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d01',
            '/config/usuarios/6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d02',
            '/config/usuarios/6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d03',
        ]);
        expect(screen.queryByText('Aguardando primeiro acesso')).toBeNull();
        expect(screen.getByText('Inativa')).toBeTruthy();
        expect(screen.getByRole('link', { name: /^Arquivadas/ }).getAttribute('href')).toBe(
            '/config/usuarios/arquivadas',
        );
        expect(screen.getByRole('link', { name: /^Pessoas/ }).getAttribute('aria-current')).toBe(
            'page',
        );
    });

    it('mostra os convites pendentes do auth com papel, validade e as ações', async () => {
        requireRoles.mockResolvedValue({
            roles: ['owner'],
            workspace: { id: WS, name: 'Agência' },
        });
        apiFetch.mockResolvedValue({ users: [], activeCount: 0 });
        listMembers.mockResolvedValue({
            members: [],
            invitations: [
                invitation('1a1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d51', 'nova@nodu.test'),
                invitation('1a1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d52', 'velha@nodu.test', {
                    role: 'strategy',
                    expiresAt: '2026-12-14T12:00:00.000Z',
                    expired: true,
                }),
                invitation('1a1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d53', 'amanha@nodu.test', {
                    expiresAt: '2026-12-16T10:00:00.000Z',
                }),
                invitation('1a1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d54', 'aceito@nodu.test', {
                    status: 'accepted',
                }),
            ],
        });
        render(await UsersPage(props()));
        expect(accessManagement).toHaveBeenCalledWith('tok', WS);
        const section = within(screen.getByRole('region', { name: 'Convites pendentes' }));
        const items = section.getAllByRole('listitem');
        expect(items).toHaveLength(3);
        expect(within(items[0]!).getByText('nova@nodu.test')).toBeTruthy();
        expect(within(items[0]!).getByText('Comercial')).toBeTruthy();
        expect(within(items[0]!).getByText('expira em 3 dias')).toBeTruthy();
        expect(within(items[1]!).getByText('Estratégico')).toBeTruthy();
        expect(within(items[1]!).getByText('expirado')).toBeTruthy();
        expect(within(items[2]!).getByText('expira em 1 dia')).toBeTruthy();
        expect(section.getAllByRole('button', { name: 'Reenviar' })).toHaveLength(3);
        expect(section.getAllByRole('button', { name: 'Cancelar' })).toHaveLength(3);
        expect(section.queryByText('aceito@nodu.test')).toBeNull();
    });

    it('sem convites pendentes a seção avisa que não há nenhum', async () => {
        requireRoles.mockResolvedValue({
            roles: ['owner'],
            workspace: { id: WS, name: 'Agência' },
        });
        apiFetch.mockResolvedValue({ users: [], activeCount: 0 });
        render(await UsersPage(props()));
        const section = within(screen.getByRole('region', { name: 'Convites pendentes' }));
        expect(section.getByText('Nenhum convite pendente.')).toBeTruthy();
    });

    it('auth indisponível: a equipe aparece e os convites mostram a mensagem', async () => {
        requireRoles.mockResolvedValue({
            roles: ['owner'],
            workspace: { id: WS, name: 'Agência' },
        });
        apiFetch.mockResolvedValue({
            users: [user('6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d01', 'Ana')],
            activeCount: 1,
        });
        listMembers.mockRejectedValue(new Error('rede'));
        const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
        render(await UsersPage(props()));
        expect(JSON.parse(String(error.mock.calls[0]?.[0]))).toMatchObject({
            route: '/config/usuarios',
            correlationId: 'corr-usuarios',
        });
        expect(screen.getByText('Ana')).toBeTruthy();
        const section = within(screen.getByRole('region', { name: 'Convites pendentes' }));
        expect(section.getByRole('alert').textContent).toBe(
            'Não foi possível falar com o login central. Tente de novo.',
        );
    });

    it('sessão encerrada ao listar convites: o redirecionamento segue até o Next', async () => {
        requireRoles.mockResolvedValue({
            roles: ['owner'],
            workspace: { id: WS, name: 'Agência' },
        });
        apiFetch.mockResolvedValue({ users: [], activeCount: 0 });
        const redirect = Object.assign(new Error('NEXT_REDIRECT'), {
            digest: 'NEXT_REDIRECT;replace;/sessao-expirada;307;',
        });
        listMembers.mockRejectedValue(redirect);
        await expect(UsersPage(props())).rejects.toBe(redirect);
    });

    it('o convite fica na seção "Convidar pessoa"', async () => {
        requireRoles.mockResolvedValue({
            roles: ['owner'],
            workspace: { id: WS, name: 'Agência' },
        });
        apiFetch.mockResolvedValue({ users: [], activeCount: 0 });
        render(await UsersPage(props()));
        expect(screen.getByRole('heading', { name: 'Convidar pessoa' })).toBeTruthy();
        expect(screen.queryByRole('heading', { name: 'Cadastrar pessoa' })).toBeNull();
    });

    it('sales não vê a tela (404)', async () => {
        requireRoles.mockRejectedValue(new Error('NEXT_NOT_FOUND'));
        await expect(UsersPage(props())).rejects.toThrow('NEXT_NOT_FOUND');
        expect(apiFetch).not.toHaveBeenCalled();
        expect(listMembers).not.toHaveBeenCalled();
    });

    it('RF-061: a página entrega a região de status e o pedido do aviso ao componente', async () => {
        requireRoles.mockResolvedValue({
            roles: ['owner'],
            workspace: { id: WS, name: 'Agência' },
        });
        apiFetch.mockResolvedValue({ users: [], activeCount: 0 });
        render(await UsersPage(props('1')));
        expect(screen.getByRole('status').textContent).toBe('');
        expect(notice).toHaveBeenLastCalledWith({ show: true });
        cleanup();
        render(await UsersPage(props()));
        expect(notice).toHaveBeenLastCalledWith({ show: false });
    });
});
