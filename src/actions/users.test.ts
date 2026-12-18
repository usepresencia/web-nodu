/**
 * Testes das ações de usuários: convite e acesso pelo login central, detalhes da NODU na api-nodu.
 *
 * @module users.test
 * @author presencia.com.br
 */
import { makeMe } from '@/lib/test/make-me';

import { TEST_COMPANY_ID } from '@/lib/test/ids';

import { ApiError } from '@/lib/api/errors';
import { beforeEach, describe, expect, it, vi } from 'vitest';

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

const {
    inviteUserAction,
    updateUserAccessAction,
    archiveUserAction,
    restoreUserAction,
    resendInvitationAction,
    cancelInvitationAction,
} = await import('./users');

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

describe('inviteUserAction', () => {
    it('convidar chama o auth com o papel e mostra "Convite enviado."', async () => {
        auth.invite.mockResolvedValue({ id: INVITATION, emailSent: true });
        await expect(inviteUserAction(null, inviteForm())).resolves.toEqual({
            ok: true,
            message: 'Convite enviado.',
        });
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(accessManagement).toHaveBeenCalledWith('tok', WS);
        expect(auth.invite).toHaveBeenCalledWith({
            name: 'Bia Souza',
            email: 'bia@presencia.com.br',
            role: 'strategy',
        });
        expect(apiSend).not.toHaveBeenCalled();
        expect(revalidatePath).toHaveBeenCalledWith('/config/usuarios');
    });

    it('convite criado sem e-mail avisa para reenviar', async () => {
        auth.invite.mockResolvedValue({ id: INVITATION, emailSent: false });
        await expect(inviteUserAction(null, inviteForm())).resolves.toEqual({
            ok: true,
            message: 'Convite criado, mas o e-mail não saiu. Use Reenviar nos convites pendentes.',
        });
    });

    it.each([
        [{ name: 'B' }, 'name', 'O nome precisa ter de 2 a 80 caracteres.'],
        [{ email: 'bia@' }, 'email', 'Informe um e-mail válido.'],
        [{ role: 'admin' }, 'role', 'Escolha o papel da pessoa.'],
    ])('valida antes de chamar o auth (%j)', async (overrides, field, message) => {
        const result = await inviteUserAction(null, inviteForm(overrides));
        expect(result).toMatchObject({
            ok: false,
            message: 'Revise as informações e tente novamente.',
            fieldErrors: { [field]: [message] },
        });
        expect(auth.invite).not.toHaveBeenCalled();
    });

    it('auth indisponível ao convidar mostra a mensagem e mantém os campos', async () => {
        auth.invite.mockRejectedValue(unavailable());
        await expect(inviteUserAction(null, inviteForm())).resolves.toEqual({
            ok: false,
            message: 'Não foi possível falar com o login central. Tente de novo.',
            values: {
                name: ['Bia Souza'],
                email: ['Bia@Presencia.com.br'],
                role: ['strategy'],
                workspaceId: [WS],
            },
        });
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('recusa do auth (já tem acesso) volta com a mensagem dele', async () => {
        auth.invite.mockRejectedValue(
            new ApiError(409, 'ALREADY_MEMBER', 'Esta pessoa já tem acesso.'),
        );
        await expect(inviteUserAction(null, inviteForm())).resolves.toMatchObject({
            ok: false,
            message: 'Esta pessoa já tem acesso.',
        });
    });

    it('não chama o auth sem o papel owner', async () => {
        requireRoles.mockRejectedValue(new Error('NEXT_NOT_FOUND'));
        await expect(inviteUserAction(null, inviteForm())).rejects.toThrow('NEXT_NOT_FOUND');
        expect(auth.invite).not.toHaveBeenCalled();
    });
});

describe('updateUserAccessAction', () => {
    it('RF-009: muda o vínculo no auth com o papel principal e depois salva na NODU', async () => {
        auth.changeMember.mockResolvedValue({});
        apiSend.mockResolvedValue({});
        await expect(
            updateUserAccessAction(ID, null, accessForm(['sales', 'strategy'])),
        ).resolves.toEqual({ ok: true, message: 'Acessos salvos.' });
        expect(auth.changeMember).toHaveBeenCalledWith(IDENTITY, {
            role: 'strategy',
            status: 'active',
        });
        expect(apiSend).toHaveBeenCalledWith(`/users/${ID}`, expect.anything(), {
            method: 'PATCH',
            body: { roles: ['sales', 'strategy'], hiddenScreens: ['financial'] },
        });
        expect(auth.changeMember.mock.invocationCallOrder[0]).toBeLessThan(
            apiSend.mock.invocationCallOrder[0]!,
        );
        expect(revalidatePath).toHaveBeenCalledWith('/config/usuarios');
    });

    it('caixa Ativa desmarcada desativa no auth', async () => {
        auth.changeMember.mockResolvedValue({});
        apiSend.mockResolvedValue({});
        await updateUserAccessAction(ID, null, accessForm(['sales'], false));
        expect(auth.changeMember).toHaveBeenCalledWith(IDENTITY, {
            role: 'sales',
            status: 'disabled',
        });
    });

    it('salvar sem nenhum papel é recusado antes de chamar o auth e a api-nodu', async () => {
        await expect(updateUserAccessAction(ID, null, accessForm([]))).resolves.toMatchObject({
            ok: false,
            message: 'Marque ao menos um papel.',
            values: { active: ['on'], hiddenScreens: ['financial'] },
        });
        expect(auth.changeMember).not.toHaveBeenCalled();
        expect(apiSend).not.toHaveBeenCalled();
    });

    it('o identityId vem da lista da api-nodu (GET /users), não do formulário', async () => {
        auth.changeMember.mockResolvedValue({});
        apiSend.mockResolvedValue({});
        await updateUserAccessAction(ID, null, accessForm(['sales']));
        // A api-nodu não tem busca individual: a pessoa vem da lista dos não arquivados.
        expect(apiFetch).toHaveBeenCalledWith('/users?archived=false', expect.anything());
        expect(auth.changeMember).toHaveBeenCalledWith(IDENTITY, expect.anything());
    });

    it('salvar acessos com recusa do auth (LAST_OWNER) mostra a mensagem do auth e não chama a api-nodu', async () => {
        auth.changeMember.mockRejectedValue(lastOwner());
        await expect(
            updateUserAccessAction(ID, null, accessForm(['sales'], false)),
        ).resolves.toMatchObject({
            ok: false,
            message: 'O workspace precisa manter pelo menos um proprietário ativo.',
        });
        expect(apiSend).not.toHaveBeenCalled();
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('auth indisponível ao salvar não grava nada na NODU', async () => {
        auth.changeMember.mockRejectedValue(unavailable());
        await expect(
            updateUserAccessAction(ID, null, accessForm(['sales'])),
        ).resolves.toMatchObject({
            ok: false,
            message: 'Não foi possível falar com o login central. Tente de novo.',
        });
        expect(apiSend).not.toHaveBeenCalled();
    });

    it('pessoa sem login no auth (identityId nulo) salva só na NODU', async () => {
        apiFetch.mockResolvedValue(team({ id: ID, identityId: null }));
        apiSend.mockResolvedValue({});
        await expect(updateUserAccessAction(ID, null, accessForm(['sales']))).resolves.toEqual({
            ok: true,
            message: 'Acessos salvos.',
        });
        expect(auth.changeMember).not.toHaveBeenCalled();
        expect(apiSend).toHaveBeenCalled();
    });

    it('falha da api-nodu depois de o auth aceitar avisa que o login central já mudou', async () => {
        auth.changeMember.mockResolvedValue({});
        apiSend.mockRejectedValue(new ApiError(409, 'CONFLICT', 'Alterado por outra pessoa.'));
        await expect(
            updateUserAccessAction(ID, null, accessForm(['sales'])),
        ).resolves.toMatchObject({
            ok: false,
            message:
                'O acesso foi alterado no login central, mas a NODU não salvou os papéis e as telas ocultas. Salve de novo.',
            values: { roles: ['sales'], active: ['on'], hiddenScreens: ['financial'] },
        });
    });

    it('sem login no auth, a recusa da api-nodu volta com a mensagem dela', async () => {
        apiFetch.mockResolvedValue(team({ id: ID, identityId: null }));
        apiSend.mockRejectedValue(new ApiError(409, 'CONFLICT', 'Alterado por outra pessoa.'));
        await expect(
            updateUserAccessAction(ID, null, accessForm(['sales'])),
        ).resolves.toMatchObject({ ok: false, message: 'Alterado por outra pessoa.' });
    });

    it('id inválido não chama nada e responde que a pessoa não foi encontrada', async () => {
        await expect(updateUserAccessAction('x', null, accessForm(['sales']))).resolves.toEqual({
            ok: false,
            message: 'Pessoa não encontrada.',
        });
        expect(apiFetch).not.toHaveBeenCalled();
        expect(auth.changeMember).not.toHaveBeenCalled();
    });

    it('pessoa que a api-nodu não acha responde não encontrada sem chamar o auth', async () => {
        apiFetch.mockResolvedValue(team({ id: OTHER, identityId: IDENTITY }));
        await expect(updateUserAccessAction(ID, null, accessForm(['sales']))).resolves.toEqual({
            ok: false,
            message: 'Pessoa não encontrada.',
        });
        expect(auth.changeMember).not.toHaveBeenCalled();
        expect(apiSend).not.toHaveBeenCalled();
    });
});

describe('sessão encerrada no meio da ação', () => {
    it('convidar deixa o redirect para /sessao-expirada seguir, sem virar mensagem', async () => {
        accessToken.mockRejectedValue(nextRedirect());
        await expect(inviteUserAction(null, inviteForm())).rejects.toMatchObject({
            digest: expect.stringContaining('NEXT_REDIRECT'),
        });
    });

    it('salvar com 401 da api-nodu deixa o redirect seguir', async () => {
        apiFetch.mockRejectedValue(nextRedirect());
        await expect(updateUserAccessAction(ID, null, accessForm(['sales']))).rejects.toMatchObject(
            {
                digest: expect.stringContaining('NEXT_REDIRECT'),
            },
        );
    });

    it('arquivar com a sessão vencida depois do auth deixa o redirect seguir', async () => {
        auth.changeMember.mockResolvedValue({});
        apiSend.mockRejectedValue(nextRedirect());
        await expect(archiveUserAction(ID, WS)).rejects.toMatchObject({
            digest: expect.stringContaining('NEXT_REDIRECT'),
        });
    });

    it('reenviar e cancelar deixam o redirect seguir', async () => {
        accessToken.mockRejectedValue(nextRedirect());
        await expect(resendInvitationAction(INVITATION, null, companyForm())).rejects.toMatchObject(
            {
                digest: expect.stringContaining('NEXT_REDIRECT'),
            },
        );
        await expect(cancelInvitationAction(INVITATION, null, companyForm())).rejects.toMatchObject(
            {
                digest: expect.stringContaining('NEXT_REDIRECT'),
            },
        );
    });
});

describe('archiveUserAction e restoreUserAction', () => {
    it('RF-061: arquivar desativa no auth, arquiva na NODU, revalida e volta para a lista', async () => {
        auth.changeMember.mockResolvedValue({});
        apiSend.mockResolvedValue({});
        await archiveUserAction(ID, WS);
        expect(auth.changeMember).toHaveBeenCalledWith(IDENTITY, { status: 'disabled' });
        expect(apiSend).toHaveBeenCalledWith(`/users/${ID}/archive`, expect.anything(), {
            method: 'POST',
        });
        expect(revalidatePath).toHaveBeenCalledWith('/config/usuarios');
        expect(revalidatePath).toHaveBeenCalledWith('/config/usuarios/arquivadas');
        expect(redirect).toHaveBeenCalledWith('/config/usuarios');
    });

    it('arquivar com recusa do auth não arquiva na NODU', async () => {
        auth.changeMember.mockRejectedValue(lastOwner());
        await expect(archiveUserAction(ID, WS)).resolves.toMatchObject({
            ok: false,
            message: 'O workspace precisa manter pelo menos um proprietário ativo.',
        });
        expect(apiSend).not.toHaveBeenCalled();
        expect(redirect).not.toHaveBeenCalled();
    });

    it('RF-061: restaurar reativa no auth, restaura na NODU e volta com o aviso', async () => {
        auth.changeMember.mockResolvedValue({});
        apiSend.mockResolvedValue({});
        await restoreUserAction(ID, WS);
        expect(apiFetch).toHaveBeenCalledWith('/users?archived=true', expect.anything());
        expect(auth.changeMember).toHaveBeenCalledWith(IDENTITY, { status: 'active' });
        expect(apiSend).toHaveBeenCalledWith(`/users/${ID}/restore`, expect.anything(), {
            method: 'POST',
        });
        expect(redirect).toHaveBeenCalledWith('/config/usuarios?restaurada=1');
    });

    it('restaurar com o auth indisponível não restaura na NODU', async () => {
        auth.changeMember.mockRejectedValue(unavailable());
        await expect(restoreUserAction(ID, WS)).resolves.toMatchObject({ ok: false });
        expect(apiSend).not.toHaveBeenCalled();
    });

    it('arquivar: falha da api-nodu depois do auth avisa que o acesso já foi desativado', async () => {
        auth.changeMember.mockResolvedValue({});
        apiSend.mockRejectedValue(new Error('rede'));
        await expect(archiveUserAction(ID, WS)).resolves.toEqual({
            ok: false,
            message:
                'O acesso foi desativado no login central, mas a NODU não arquivou a pessoa. Tente arquivar de novo.',
        });
        expect(redirect).not.toHaveBeenCalled();
    });

    it('restaurar: falha da api-nodu depois do auth avisa que o acesso já foi reativado', async () => {
        auth.changeMember.mockResolvedValue({});
        apiSend.mockRejectedValue(new ApiError(404, 'NOT_FOUND', 'Pessoa não encontrada.'));
        await expect(restoreUserAction(ID, WS)).resolves.toEqual({
            ok: false,
            message:
                'O acesso foi reativado no login central, mas a NODU não restaurou a pessoa. Tente restaurar de novo.',
        });
    });

    it('ids inválidos não chamam nada', async () => {
        await expect(archiveUserAction('x', WS)).resolves.toEqual({
            ok: false,
            message: 'Pessoa não encontrada.',
        });
        await expect(restoreUserAction('x', WS)).resolves.toEqual({
            ok: false,
            message: 'Pessoa não encontrada.',
        });
        expect(auth.changeMember).not.toHaveBeenCalled();
    });
});

describe('convites pendentes', () => {
    it('reenviar chama o auth e confirma o envio', async () => {
        auth.resend.mockResolvedValue({ id: INVITATION, emailSent: true });
        await expect(resendInvitationAction(INVITATION, null, companyForm())).resolves.toEqual({
            ok: true,
            message: 'Convite reenviado.',
        });
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(auth.resend).toHaveBeenCalledWith(INVITATION);
        expect(revalidatePath).toHaveBeenCalledWith('/config/usuarios');
    });

    it('reenviar antes de 60 s mostra a mensagem do auth', async () => {
        auth.resend.mockRejectedValue(
            new ApiError(429, 'INVITATION_COOLDOWN', 'Aguarde um minuto para reenviar o convite.'),
        );
        await expect(resendInvitationAction(INVITATION, null, companyForm())).resolves.toEqual({
            ok: false,
            message: 'Aguarde um minuto para reenviar o convite.',
        });
    });

    it('reenvio sem e-mail avisa', async () => {
        auth.resend.mockResolvedValue({ id: INVITATION, emailSent: false });
        await expect(resendInvitationAction(INVITATION, null, companyForm())).resolves.toEqual({
            ok: false,
            message: 'O convite foi renovado, mas o e-mail não saiu. Tente de novo mais tarde.',
        });
    });

    it('cancelar chama o auth e revalida a lista', async () => {
        auth.cancel.mockResolvedValue(undefined);
        await expect(cancelInvitationAction(INVITATION, null, companyForm())).resolves.toEqual({
            ok: true,
            message: 'Convite cancelado.',
        });
        expect(auth.cancel).toHaveBeenCalledWith(INVITATION);
        expect(revalidatePath).toHaveBeenCalledWith('/config/usuarios');
    });

    it('id de convite inválido não chama o auth', async () => {
        await expect(cancelInvitationAction('x', null, companyForm())).resolves.toEqual({
            ok: false,
            message: 'Convite não encontrado.',
        });
        await expect(resendInvitationAction('x', null, companyForm())).resolves.toEqual({
            ok: false,
            message: 'Convite não encontrado.',
        });
        expect(auth.cancel).not.toHaveBeenCalled();
        expect(auth.resend).not.toHaveBeenCalled();
    });
});

describe('aba aberta em outra empresa', () => {
    it('ação com a empresa antiga é recusada e não chama nada', async () => {
        const results = await Promise.all([
            inviteUserAction(null, inviteForm({ workspaceId: STALE_WS })),
            updateUserAccessAction(ID, null, accessFormIn(STALE_WS)),
            archiveUserAction(ID, STALE_WS),
            restoreUserAction(ID, STALE_WS),
            resendInvitationAction(INVITATION, null, companyForm(STALE_WS)),
            cancelInvitationAction(INVITATION, null, companyForm(STALE_WS)),
        ]);
        results.forEach(result => expect(result).toEqual(COMPANY_CHANGED));
        expect(accessToken).not.toHaveBeenCalled();
        expect(accessManagement).not.toHaveBeenCalled();
        expect(apiFetch).not.toHaveBeenCalled();
        expect(apiSend).not.toHaveBeenCalled();
        expect(revalidatePath).not.toHaveBeenCalled();
        expect(redirect).not.toHaveBeenCalled();
    });

    it('formulário sem a empresa também é recusado', async () => {
        const form = inviteForm();
        form.delete('workspaceId');
        await expect(inviteUserAction(null, form)).resolves.toEqual(COMPANY_CHANGED);
        expect(auth.invite).not.toHaveBeenCalled();
    });
});
