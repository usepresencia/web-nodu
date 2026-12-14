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
vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('@/lib/api/client', () => ({ apiSend }));
vi.mock('next/cache', () => ({ revalidatePath }));

const { registerUserAction } = await import('./users');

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

    it('RF-008: exige admin, envia nome, e-mail e papéis à API e revalida a lista', async () => {
        apiSend.mockResolvedValue({});
        await expect(registerUserAction(null, form())).resolves.toEqual({ ok: true });
        expect(requireRoles).toHaveBeenCalledWith('admin');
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
        });
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('erro inesperado vira a mensagem genérica', async () => {
        apiSend.mockRejectedValue(new Error('rede'));
        await expect(registerUserAction(null, form())).resolves.toEqual({
            ok: false,
            message: 'Não foi possível concluir esta operação.',
        });
    });

    it('não chama a API sem o papel admin', async () => {
        requireRoles.mockRejectedValue(new Error('NOT_FOUND'));
        await expect(registerUserAction(null, form())).rejects.toThrow('NOT_FOUND');
        expect(apiSend).not.toHaveBeenCalled();
    });
});
