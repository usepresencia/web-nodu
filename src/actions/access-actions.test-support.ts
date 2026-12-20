/**
 * Testes das ações de usuários: convite e acesso pelo login central, detalhes da NODU na api-nodu.
 *
 * @module access-actions.test-support
 * @author presencia.com.br
 */
import { makeMe } from '@/lib/test/make-me';

import { TEST_COMPANY_ID } from '@/lib/test/ids';

import { ApiError } from '@/lib/api/errors';
import { beforeEach, vi } from 'vitest';

const requireRoles = vi.fn();
const apiSend = vi.fn();
const apiFetch = vi.fn();
const revalidatePath = vi.fn();
const redirect = vi.fn();
const auth = {
    invite: vi.fn(),
    resend: vi.fn(),
    cancel: vi.fn(),
    changeMember: vi.fn(),
};
const accessManagement = vi.fn(() => auth);
vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('@/lib/api/client', () => ({ apiSend, apiFetch }));
const accessToken = vi.fn();
vi.mock('@/lib/auth/current-session', () => ({ accessToken }));
vi.mock('@/lib/auth/access-management', () => ({
    accessManagement,
    AUTH_UNAVAILABLE_MESSAGE: 'Não foi possível falar com o login central. Tente de novo.',
}));
vi.mock('next/cache', () => ({ revalidatePath }));
// O `unstable_rethrow` é o real: relança os erros de navegação do Next (redirect, notFound).
vi.mock('next/navigation', async original => ({
    ...(await original<typeof import('next/navigation')>()),
    redirect,
}));

const { cancelInvitationAction, inviteUserAction, resendInvitationAction } =
    await import('./invitations');
const { updateUserAccessAction, archiveUserAction, restoreUserAction } = await import('./users');

const ID = '6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d01';
const IDENTITY = '0b1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d99';
const OTHER = '6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d02';
/** Resposta de `GET /users`: a equipe com as pessoas dadas. */
const team = (...users: { id: string; identityId: string | null }[]) => ({
    users,
    activeCount: users.length,
});
/** Erro que o `redirect()` do Next lança. */
const nextRedirect = () =>
    Object.assign(new Error('NEXT_REDIRECT'), {
        digest: 'NEXT_REDIRECT;replace;/sessao-expirada;307;',
    });
const INVITATION = '1a1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d55';
/** Empresa da sessão e a de uma aba aberta antes da troca de empresa. */
const WS = TEST_COMPANY_ID;
const STALE_WS = '7d2e4c6a-1b3f-4a5c-8e9d-0f1a2b3c4d5e';
const COMPANY_CHANGED = { ok: false, message: 'A empresa mudou. Recarregue a página.' };
/** Formulário só com a empresa em que a página foi aberta (Reenviar e Cancelar). */
const companyForm = (workspaceId = WS) => {
    const data = new FormData();
    data.set('workspaceId', workspaceId);
    return data;
};
const unavailable = () =>
    new ApiError(
        503,
        'AUTH_UNAVAILABLE',
        'Não foi possível falar com o login central. Tente de novo.',
    );
const lastOwner = () =>
    new ApiError(409, 'LAST_OWNER', 'O workspace precisa manter pelo menos um proprietário ativo.');

const inviteForm = (overrides: Record<string, string> = {}) => {
    const data = new FormData();
    const fields = {
        name: 'Bia Souza',
        email: 'Bia@Presencia.com.br',
        role: 'strategy',
        workspaceId: WS,
        ...overrides,
    };
    Object.entries(fields).forEach(([key, value]) => data.set(key, value));
    return data;
};

const accessForm = (roles: string[], active = true) => {
    const data = companyForm();
    roles.forEach(role => data.append('roles', role));
    if (active) data.set('active', 'on');
    data.append('hiddenScreens', 'financial');
    return data;
};

/** Formulário de acessos aberto na empresa dada. */
const accessFormIn = (workspaceId: string) => {
    const data = accessForm(['sales']);
    data.set('workspaceId', workspaceId);
    return data;
};

beforeEach(() => {
    vi.clearAllMocks();
    requireRoles.mockResolvedValue(makeMe(['owner']));
    // A pessoa como a api-nodu a devolve: o identityId vem daqui, não do navegador.
    accessToken.mockResolvedValue('tok');
    apiFetch.mockResolvedValue(team({ id: ID, identityId: IDENTITY }));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

/** Dependências e formulários isolados das ações de acesso. */
export const accessActionsTest = {
    requireRoles,
    apiSend,
    apiFetch,
    revalidatePath,
    redirect,
    auth,
    accessManagement,
    accessToken,
    updateUserAccessAction,
    archiveUserAction,
    restoreUserAction,
    cancelInvitationAction,
    inviteUserAction,
    resendInvitationAction,
    ID,
    IDENTITY,
    OTHER,
    team,
    nextRedirect,
    INVITATION,
    WS,
    STALE_WS,
    COMPANY_CHANGED,
    companyForm,
    unavailable,
    lastOwner,
    inviteForm,
    accessForm,
    accessFormIn,
};
