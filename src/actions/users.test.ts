/**
 * Testes da ação de cadastro de pessoa.
 *
 * @module users.test
 * @author presencia.com.br
 */
import { ApiError } from '@/lib/api/errors';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const requireRoles = vi.fn();
const apiSend = vi.fn();
const revalidatePath = vi.fn();
const redirect = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('@/lib/api/client', () => ({ apiSend }));
vi.mock('next/cache', () => ({ revalidatePath }));
vi.mock('next/navigation', () => ({ redirect }));

const { registerUserAction, updateUserAccessAction, archiveUserAction, restoreUserAction } =
    await import('./users');

const form = () => {
    const data = new FormData();
    data.set('name', 'Bia');
    data.set('email', 'bia@presencia.com.br');
    data.append('roles', 'sales');
    data.append('roles', 'strategy');
    return data;
};

describe('registerUserAction', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        requireRoles.mockResolvedValue({});
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    it('RF-008: exige proprietário, envia nome, e-mail e papéis à API e revalida a lista', async () => {
        apiSend.mockResolvedValue({});
        await expect(registerUserAction(null, form())).resolves.toEqual({ ok: true });
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(apiSend).toHaveBeenCalledWith('/users', expect.anything(), {
            method: 'POST',
            body: { name: 'Bia', email: 'bia@presencia.com.br', roles: ['sales', 'strategy'] },
        });
        expect(revalidatePath).toHaveBeenCalledWith('/config/usuarios');
    });

    it('RF-008: erro da API volta com a mensagem e os erros por campo', async () => {
        apiSend.mockRejectedValue(
            new ApiError(400, 'VALIDATION_ERROR', 'Dados inválidos', {
                email: ['E-mail inválido'],
            }),
        );
        await expect(registerUserAction(null, form())).resolves.toEqual({
            ok: false,
            message: 'Dados inválidos',
            fieldErrors: { email: ['E-mail inválido'] },
            values: {
                name: ['Bia'],
                email: ['bia@presencia.com.br'],
                roles: ['sales', 'strategy'],
            },
        });
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('PROFILE_NAME_INVALID aparece junto do campo Nome', async () => {
        apiSend.mockRejectedValue(
            new ApiError(400, 'PROFILE_NAME_INVALID', 'O nome precisa ter de 2 a 80 caracteres.'),
        );
        await expect(registerUserAction(null, form())).resolves.toMatchObject({
            ok: false,
            fieldErrors: { name: ['O nome precisa ter de 2 a 80 caracteres.'] },
        });
    });

    it('resposta fora do contrato não mostra o caminho da API', async () => {
        apiSend.mockRejectedValue(
            new ApiError(502, 'INVALID_RESPONSE', 'Resposta inesperada de /users'),
        );
        await expect(registerUserAction(null, form())).resolves.toMatchObject({
            ok: false,
            message: 'Não foi possível concluir esta operação.',
        });
    });

    it('403 da API volta como mensagem', async () => {
        apiSend.mockRejectedValue(
            new ApiError(403, 'FORBIDDEN', 'Você não tem acesso a esta funcionalidade.'),
        );
        await expect(registerUserAction(null, form())).resolves.toMatchObject({
            ok: false,
            message: 'Você não tem acesso a esta funcionalidade.',
        });
    });

    it('erro inesperado vira a mensagem genérica', async () => {
        apiSend.mockRejectedValue(new Error('rede'));
        await expect(registerUserAction(null, form())).resolves.toMatchObject({
            ok: false,
            message: 'Não foi possível concluir esta operação.',
        });
    });

    it('não chama a API sem o papel owner', async () => {
        requireRoles.mockRejectedValue(new Error('NOT_FOUND'));
        await expect(registerUserAction(null, form())).rejects.toThrow('NOT_FOUND');
        expect(apiSend).not.toHaveBeenCalled();
    });
});

const accessForm = () => {
    const data = new FormData();
    data.append('roles', 'owner');
    data.append('roles', 'sales');
    data.set('active', 'on');
    data.append('hiddenScreens', 'financial');
    return data;
};

const ID = '6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d01';

describe('updateUserAccessAction', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        requireRoles.mockResolvedValue({});
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    it('RF-009: exige proprietário, envia papéis, situação e telas ocultas e revalida a lista', async () => {
        apiSend.mockResolvedValue({});
        await expect(updateUserAccessAction(ID, null, accessForm())).resolves.toEqual({
            ok: true,
        });
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(apiSend).toHaveBeenCalledWith(`/users/${ID}`, expect.anything(), {
            method: 'PATCH',
            body: { roles: ['owner', 'sales'], active: true, hiddenScreens: ['financial'] },
        });
        expect(revalidatePath).toHaveBeenCalledWith('/config/usuarios');
    });

    it('RF-009: caixa Ativa desmarcada envia active false', async () => {
        apiSend.mockResolvedValue({});
        const data = accessForm();
        data.delete('active');
        await updateUserAccessAction(ID, null, data);
        expect(apiSend.mock.calls[0]![2].body.active).toBe(false);
    });

    it('RN-007: a recusa 409 da API volta como mensagem', async () => {
        apiSend.mockRejectedValue(
            new ApiError(
                409,
                'CONFLICT',
                'Você não pode tirar o seu próprio acesso de proprietário.',
                {},
            ),
        );
        await expect(updateUserAccessAction(ID, null, accessForm())).resolves.toEqual({
            ok: false,
            message: 'Você não pode tirar o seu próprio acesso de proprietário.',
            values: { roles: ['owner', 'sales'], active: ['on'], hiddenScreens: ['financial'] },
        });
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('erro inesperado vira a mensagem genérica', async () => {
        apiSend.mockRejectedValue(new Error('rede'));
        await expect(updateUserAccessAction(ID, null, accessForm())).resolves.toMatchObject({
            ok: false,
            message: 'Não foi possível concluir esta operação.',
        });
    });

    it('não chama a API sem o papel owner', async () => {
        requireRoles.mockRejectedValue(new Error('NOT_FOUND'));
        await expect(updateUserAccessAction(ID, null, accessForm())).rejects.toThrow('NOT_FOUND');
        expect(apiSend).not.toHaveBeenCalled();
    });
});

describe('archiveUserAction', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        requireRoles.mockResolvedValue({});
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    it('RF-061: arquiva, revalida as duas listas e volta para a lista', async () => {
        apiSend.mockResolvedValue({});
        redirect.mockImplementation(() => {
            throw new Error('NEXT_REDIRECT');
        });
        await expect(archiveUserAction(ID)).rejects.toThrow('NEXT_REDIRECT');
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(apiSend).toHaveBeenCalledWith(`/users/${ID}/archive`, expect.anything(), {
            method: 'POST',
        });
        expect(revalidatePath).toHaveBeenCalledWith('/config/usuarios');
        expect(revalidatePath).toHaveBeenCalledWith('/config/usuarios/arquivadas');
        expect(redirect).toHaveBeenCalledWith('/config/usuarios');
    });

    it('RN-007: recusa da API volta como mensagem, sem redirecionar', async () => {
        apiSend.mockRejectedValue(
            new ApiError(
                409,
                'CONFLICT',
                'Você não pode tirar o seu próprio acesso de proprietário.',
                {},
            ),
        );
        await expect(archiveUserAction(ID)).resolves.toEqual({
            ok: false,
            message: 'Você não pode tirar o seu próprio acesso de proprietário.',
        });
        expect(redirect).not.toHaveBeenCalled();
    });
});

describe('restoreUserAction', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        requireRoles.mockResolvedValue({});
    });

    it('RF-061: restaura e revalida as duas listas', async () => {
        apiSend.mockResolvedValue({});
        redirect.mockImplementation(() => {
            throw new Error('NEXT_REDIRECT');
        });
        await expect(restoreUserAction(ID)).rejects.toThrow('NEXT_REDIRECT');
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(apiSend).toHaveBeenCalledWith(`/users/${ID}/restore`, expect.anything(), {
            method: 'POST',
        });
        expect(revalidatePath).toHaveBeenCalledWith('/config/usuarios');
        expect(revalidatePath).toHaveBeenCalledWith('/config/usuarios/arquivadas');
    });

    it('RF-061: depois de restaurar volta à lista com o aviso de pessoa restaurada', async () => {
        apiSend.mockResolvedValue({});
        redirect.mockImplementation(() => {
            throw new Error('NEXT_REDIRECT');
        });
        await expect(restoreUserAction(ID)).rejects.toThrow('NEXT_REDIRECT');
        expect(redirect).toHaveBeenCalledWith('/config/usuarios?restaurada=1');
    });

    it('recusa da API volta como mensagem, sem redirecionar', async () => {
        apiSend.mockRejectedValue(new ApiError(404, 'NOT_FOUND', 'Pessoa não encontrada.'));
        await expect(restoreUserAction(ID)).resolves.toEqual({
            ok: false,
            message: 'Pessoa não encontrada.',
        });
        expect(redirect).not.toHaveBeenCalled();
    });

    it('não chama a API sem o papel owner', async () => {
        requireRoles.mockRejectedValue(new Error('NOT_FOUND'));
        await expect(restoreUserAction(ID)).rejects.toThrow('NOT_FOUND');
        expect(apiSend).not.toHaveBeenCalled();
    });
});

describe('id da pessoa inválido', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        requireRoles.mockResolvedValue({});
    });

    it.each([
        ['updateUserAccessAction', () => updateUserAccessAction('../x', null, accessForm())],
        ['archiveUserAction', () => archiveUserAction('../x')],
        ['restoreUserAction', () => restoreUserAction('x?y#z')],
    ])('%s recusa id que não é UUID sem chamar a API', async (_name, run) => {
        await expect(run()).resolves.toEqual({ ok: false, message: 'Pessoa não encontrada.' });
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(apiSend).not.toHaveBeenCalled();
        expect(redirect).not.toHaveBeenCalled();
    });
});

describe('id inválido nas ações de arquivar e restaurar', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        requireRoles.mockResolvedValue({});
    });

    it('não chama a API e responde que a pessoa não foi encontrada', async () => {
        for (const action of [archiveUserAction, restoreUserAction]) {
            await expect(action('../x')).resolves.toEqual({
                ok: false,
                message: 'Pessoa não encontrada.',
            });
        }
        expect(apiSend).not.toHaveBeenCalled();
    });
});
