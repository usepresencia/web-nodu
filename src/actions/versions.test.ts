/**
 * Testes da ação que restaura uma versão das configurações.
 *
 * @module versions.test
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

const { restoreVersion } = await import('./versions');

const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const CONFLICT = 'Alguém alterou isto enquanto você editava. Recarregue para ver a versão atual.';

const form = (overrides: Record<string, string> = {}) => {
    const data = new FormData();
    Object.entries({
        workspaceId: WS,
        subject: 'config:brand',
        version: '1',
        current: '4',
        ...overrides,
    }).forEach(([key, value]) => data.set(key, value));
    return data;
};

beforeEach(() => {
    vi.clearAllMocks();
    requireRoles.mockResolvedValue({ workspace: { id: WS, name: 'Agência' } });
    apiSend.mockResolvedValue({ version: 5 });
});

describe('restoreVersion', () => {
    it('restaura a versão escolhida mandando a versão lida e atualiza as configurações', async () => {
        expect(await restoreVersion(null, form())).toEqual({
            ok: true,
            message: 'Versão restaurada.',
        });
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(apiSend).toHaveBeenCalledWith(
            '/config-versions/config%3Abrand/1/restore',
            expect.anything(),
            { method: 'POST', body: { version: 4 } },
        );
        expect(revalidatePath).toHaveBeenCalledWith('/config', 'layout');
    });

    it('restaura a versão 0 (padrão)', async () => {
        await restoreVersion(null, form({ version: '0' }));
        expect(apiSend).toHaveBeenCalledWith(
            '/config-versions/config%3Abrand/0/restore',
            expect.anything(),
            { method: 'POST', body: { version: 4 } },
        );
    });

    it('conflito devolve o aviso da API', async () => {
        apiSend.mockRejectedValue(new ApiError(409, 'CONFLICT', CONFLICT));
        expect(await restoreVersion(null, form())).toEqual({ ok: false, message: CONFLICT });
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('empresa trocada em outra aba é recusada sem restaurar', async () => {
        expect(
            await restoreVersion(
                null,
                form({ workspaceId: '7d2e4c6a-1b3f-4a5c-8e9d-0f1a2b3c4d5e' }),
            ),
        ).toEqual({ ok: false, message: 'A empresa mudou. Recarregue a página.' });
        expect(apiSend).not.toHaveBeenCalled();
    });

    it('versões inválidas e assunto vazio são recusados sem chamar a API', async () => {
        expect(await restoreVersion(null, form({ version: 'x' }))).toMatchObject({ ok: false });
        expect(await restoreVersion(null, form({ current: '' }))).toMatchObject({ ok: false });
        expect(await restoreVersion(null, form({ subject: '' }))).toMatchObject({ ok: false });
        expect(apiSend).not.toHaveBeenCalled();
    });

    it('NOT_FOUND da API (assunto de outra empresa) vira mensagem na tela', async () => {
        apiSend.mockRejectedValue(new ApiError(404, 'NOT_FOUND', 'Não encontrado.'));
        expect(await restoreVersion(null, form())).toEqual({
            ok: false,
            message: 'Não encontrado.',
        });
    });
});
