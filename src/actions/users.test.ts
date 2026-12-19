/**
 * Testes das ações de users.
 * @module users.test
 * @author presencia.com.br
 */
import { ApiError } from '@/lib/api/errors';
import { describe, expect, it } from 'vitest';
import { accessActionsTest } from './access-actions.test-support';
const {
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
} = accessActionsTest;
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
        await expect(archiveUserAction(ID, null, companyForm(WS))).rejects.toMatchObject({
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
        await archiveUserAction(ID, null, companyForm(WS));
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
        await expect(archiveUserAction(ID, null, companyForm(WS))).resolves.toMatchObject({
            ok: false,
            message: 'O workspace precisa manter pelo menos um proprietário ativo.',
        });
        expect(apiSend).not.toHaveBeenCalled();
        expect(redirect).not.toHaveBeenCalled();
    });

    it('RF-061: restaurar reativa no auth, restaura na NODU e volta com o aviso', async () => {
        auth.changeMember.mockResolvedValue({});
        apiSend.mockResolvedValue({});
        await restoreUserAction(ID, null, companyForm(WS));
        expect(apiFetch).toHaveBeenCalledWith('/users?archived=true', expect.anything());
        expect(auth.changeMember).toHaveBeenCalledWith(IDENTITY, { status: 'active' });
        expect(apiSend).toHaveBeenCalledWith(`/users/${ID}/restore`, expect.anything(), {
            method: 'POST',
        });
        expect(redirect).toHaveBeenCalledWith('/config/usuarios?restaurada=1');
    });

    it('restaurar com o auth indisponível não restaura na NODU', async () => {
        auth.changeMember.mockRejectedValue(unavailable());
        await expect(restoreUserAction(ID, null, companyForm(WS))).resolves.toMatchObject({
            ok: false,
        });
        expect(apiSend).not.toHaveBeenCalled();
    });

    it('arquivar: falha da api-nodu depois do auth avisa que o acesso já foi desativado', async () => {
        auth.changeMember.mockResolvedValue({});
        apiSend.mockRejectedValue(new Error('rede'));
        await expect(archiveUserAction(ID, null, companyForm(WS))).resolves.toEqual({
            ok: false,
            message:
                'O acesso foi desativado no login central, mas a NODU não arquivou a pessoa. Tente arquivar de novo.',
        });
        expect(redirect).not.toHaveBeenCalled();
    });

    it('restaurar: falha da api-nodu depois do auth avisa que o acesso já foi reativado', async () => {
        auth.changeMember.mockResolvedValue({});
        apiSend.mockRejectedValue(new ApiError(404, 'NOT_FOUND', 'Pessoa não encontrada.'));
        await expect(restoreUserAction(ID, null, companyForm(WS))).resolves.toEqual({
            ok: false,
            message:
                'O acesso foi reativado no login central, mas a NODU não restaurou a pessoa. Tente restaurar de novo.',
        });
    });

    it('ids inválidos não chamam nada', async () => {
        await expect(archiveUserAction('x', null, companyForm(WS))).resolves.toEqual({
            ok: false,
            message: 'Pessoa não encontrada.',
        });
        await expect(restoreUserAction('x', null, companyForm(WS))).resolves.toEqual({
            ok: false,
            message: 'Pessoa não encontrada.',
        });
        expect(auth.changeMember).not.toHaveBeenCalled();
    });
});

describe('aba aberta em outra empresa', () => {
    it('ação com a empresa antiga é recusada e não chama nada', async () => {
        const results = await Promise.all([
            inviteUserAction(null, inviteForm({ workspaceId: STALE_WS })),
            updateUserAccessAction(ID, null, accessFormIn(STALE_WS)),
            archiveUserAction(ID, null, companyForm(STALE_WS)),
            restoreUserAction(ID, null, companyForm(STALE_WS)),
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

describe.each([
    ['archive', accessActionsTest.archiveUserAction],
    ['restore', accessActionsTest.restoreUserAction],
] as const)('%s: guardas e identidade', (_verb, action) => {
    it('recusa proprietário antes de qualquer efeito', async () => {
        accessActionsTest.requireRoles.mockRejectedValue(new Error('NEXT_NOT_FOUND'));
        await expect(action(ID, null, companyForm())).rejects.toThrow('NEXT_NOT_FOUND');
        expect(apiFetch).not.toHaveBeenCalled();
        expect(apiSend).not.toHaveBeenCalled();
        expect(auth.changeMember).not.toHaveBeenCalled();
    });
    it('falha de busca impede escritas', async () => {
        apiFetch.mockRejectedValue(new ApiError(503, 'API_UNAVAILABLE', 'Busca indisponível.'));
        await expect(action(ID, null, companyForm())).resolves.toMatchObject({ ok: false });
        expect(apiSend).not.toHaveBeenCalled();
        expect(auth.changeMember).not.toHaveBeenCalled();
    });
    it('não encontrada impede escritas', async () => {
        apiFetch.mockResolvedValue({ users: [], activeCount: 0 });
        await expect(action(ID, null, companyForm())).resolves.toEqual({
            ok: false,
            message: 'Pessoa não encontrada.',
        });
        expect(apiSend).not.toHaveBeenCalled();
        expect(auth.changeMember).not.toHaveBeenCalled();
    });
    it('identidade e id forjados no formulário não mudam o alvo', async () => {
        const form = companyForm();
        form.set('identityId', 'forged');
        form.set('id', 'forged');
        await action(ID, null, form);
        expect(auth.changeMember).toHaveBeenCalledWith(IDENTITY, expect.anything());
        expect(apiSend.mock.calls[0][0]).toContain(`/users/${ID}/`);
    });
    it('sem identidade, mantém a recusa normal da API', async () => {
        apiFetch.mockResolvedValue({ users: [{ id: ID, identityId: null }], activeCount: 1 });
        apiSend.mockRejectedValue(new ApiError(409, 'CONFLICT', 'Recusa original.'));
        await expect(action(ID, null, companyForm())).resolves.toMatchObject({
            ok: false,
            message: 'Recusa original.',
        });
        expect(auth.changeMember).not.toHaveBeenCalled();
    });
});
