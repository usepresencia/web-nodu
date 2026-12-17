/**
 * Testes das ações dos feriados da empresa.
 *
 * @module holidays.test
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

const { archiveHoliday, createHoliday, renameHoliday, unarchiveHoliday } =
    await import('./holidays');

const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const STALE_WS = '7d2e4c6a-1b3f-4a5c-8e9d-0f1a2b3c4d5e';
const ID = '3c9d1e2f-4a5b-4c6d-8e7f-901a2b3c4d5e';

const form = (fields: Record<string, string>) => {
    const data = new FormData();
    Object.entries({ workspaceId: WS, ...fields }).forEach(([key, value]) => data.set(key, value));
    return data;
};

beforeEach(() => {
    vi.clearAllMocks();
    requireRoles.mockResolvedValue({ workspace: { id: WS, name: 'Agência' } });
    apiSend.mockResolvedValue({});
});

describe('createHoliday', () => {
    it('inclui o feriado e atualiza a tela do calendário', async () => {
        expect(
            await createHoliday(null, form({ date: '2026-03-19', name: 'Aniversário' })),
        ).toEqual({ ok: true, message: 'Feriado incluído.' });
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(apiSend).toHaveBeenCalledWith('/holidays', expect.anything(), {
            method: 'POST',
            body: { date: '2026-03-19', name: 'Aniversário' },
        });
        expect(revalidatePath).toHaveBeenCalledWith('/config/calendario');
    });

    it('data nacional ou já ocupada mostra a mensagem da API junto do campo de data', async () => {
        apiSend.mockRejectedValue(
            new ApiError(409, 'CONFLICT', 'Esta data já é feriado nacional.'),
        );
        expect(
            await createHoliday(null, form({ date: '2026-09-07', name: 'Teste' })),
        ).toMatchObject({
            ok: false,
            message: 'Esta data já é feriado nacional.',
            fieldErrors: { date: ['Esta data já é feriado nacional.'] },
            values: { date: ['2026-09-07'], name: ['Teste'] },
        });
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('erro de validação da API fica no campo indicado', async () => {
        apiSend.mockRejectedValue(
            new ApiError(400, 'VALIDATION_ERROR', 'Dados inválidos.', {
                name: ['O nome deve ter de 2 a 60 caracteres.'],
            }),
        );
        expect(await createHoliday(null, form({ date: '2026-03-19', name: 'A' }))).toMatchObject({
            ok: false,
            fieldErrors: { name: ['O nome deve ter de 2 a 60 caracteres.'] },
        });
    });

    it('empresa trocada em outra aba é recusada sem gravar', async () => {
        expect(await createHoliday(null, form({ workspaceId: STALE_WS }))).toEqual({
            ok: false,
            message: 'A empresa mudou. Recarregue a página.',
        });
        expect(apiSend).not.toHaveBeenCalled();
    });
});

describe('renameHoliday', () => {
    it('renomeia o feriado', async () => {
        expect(await renameHoliday(null, form({ id: ID, name: 'Novo nome' }))).toEqual({
            ok: true,
            message: 'Alterações salvas.',
        });
        expect(apiSend).toHaveBeenCalledWith(`/holidays/${ID}`, expect.anything(), {
            method: 'PATCH',
            body: { name: 'Novo nome' },
        });
        expect(revalidatePath).toHaveBeenCalledWith('/config/calendario');
    });

    it('sem id recusa sem chamar a API', async () => {
        expect(await renameHoliday(null, form({ name: 'X' }))).toMatchObject({ ok: false });
        expect(apiSend).not.toHaveBeenCalled();
    });
});

describe('archiveHoliday e unarchiveHoliday', () => {
    it('arquivam e desarquivam pelo id', async () => {
        await archiveHoliday(null, form({ id: ID }));
        await unarchiveHoliday(null, form({ id: ID }));
        expect(apiSend).toHaveBeenNthCalledWith(1, `/holidays/${ID}/archive`, expect.anything(), {
            method: 'POST',
        });
        expect(apiSend).toHaveBeenNthCalledWith(2, `/holidays/${ID}/unarchive`, expect.anything(), {
            method: 'POST',
        });
        expect(revalidatePath).toHaveBeenCalledTimes(2);
    });

    it('data já ocupada ao desarquivar mostra a mensagem da API', async () => {
        apiSend.mockRejectedValue(
            new ApiError(409, 'CONFLICT', 'Já existe um feriado nesta data.'),
        );
        expect(await unarchiveHoliday(null, form({ id: ID }))).toMatchObject({
            ok: false,
            message: 'Já existe um feriado nesta data.',
        });
    });

    it('empresa trocada em outra aba é recusada sem gravar', async () => {
        expect(await archiveHoliday(null, form({ id: ID, workspaceId: STALE_WS }))).toMatchObject({
            ok: false,
        });
        expect(apiSend).not.toHaveBeenCalled();
    });
});
