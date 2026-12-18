/**
 * Testes das ações dos feriados da empresa.
 *
 * @module holidays.test
 * @author presencia.com.br
 */
import { formData } from '@/lib/test/form-data';
import { makeMe } from '@/lib/test/make-me';

import { TEST_COMPANY_ID } from '@/lib/test/ids';

import { ApiError } from '@/lib/api/errors';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const requireRoles = vi.fn();
const apiSend = vi.fn();
const revalidatePath = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('@/lib/api/client', () => ({ apiSend }));
vi.mock('next/cache', () => ({ revalidatePath }));

const { archiveHolidayAction, createHolidayAction, renameHolidayAction, unarchiveHolidayAction } =
    await import('./holidays');

const WS = TEST_COMPANY_ID;
const STALE_WS = '7d2e4c6a-1b3f-4a5c-8e9d-0f1a2b3c4d5e';
const ID = '3c9d1e2f-4a5b-4c6d-8e7f-901a2b3c4d5e';

const form = (fields: Record<string, string>) => formData(fields, { workspaceId: WS });

beforeEach(() => {
    vi.clearAllMocks();
    requireRoles.mockResolvedValue(makeMe(['owner']));
    apiSend.mockResolvedValue({});
});

describe('createHolidayAction', () => {
    it('inclui o feriado e atualiza a tela do calendário', async () => {
        expect(
            await createHolidayAction(null, form({ date: '2026-03-19', name: 'Aniversário' })),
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
            await createHolidayAction(null, form({ date: '2026-09-07', name: 'Teste' })),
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
        expect(
            await createHolidayAction(null, form({ date: '2026-03-19', name: 'A' })),
        ).toMatchObject({
            ok: false,
            fieldErrors: { name: ['O nome deve ter de 2 a 60 caracteres.'] },
        });
    });

    it('empresa trocada em outra aba é recusada sem gravar', async () => {
        expect(await createHolidayAction(null, form({ workspaceId: STALE_WS }))).toEqual({
            ok: false,
            message: 'A empresa mudou. Recarregue a página.',
        });
        expect(apiSend).not.toHaveBeenCalled();
    });
});

describe('renameHolidayAction', () => {
    it('renomeia o feriado', async () => {
        expect(await renameHolidayAction(null, form({ id: ID, name: 'Novo nome' }))).toEqual({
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
        expect(await renameHolidayAction(null, form({ name: 'X' }))).toMatchObject({ ok: false });
        expect(apiSend).not.toHaveBeenCalled();
    });
});

describe('archiveHolidayAction e unarchiveHolidayAction', () => {
    it('arquivam e desarquivam pelo id', async () => {
        await archiveHolidayAction(null, form({ id: ID }));
        await unarchiveHolidayAction(null, form({ id: ID }));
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
        expect(await unarchiveHolidayAction(null, form({ id: ID }))).toMatchObject({
            ok: false,
            message: 'Já existe um feriado nesta data.',
        });
    });

    it('empresa trocada em outra aba é recusada sem gravar', async () => {
        expect(
            await archiveHolidayAction(null, form({ id: ID, workspaceId: STALE_WS })),
        ).toMatchObject({
            ok: false,
        });
        expect(apiSend).not.toHaveBeenCalled();
    });
});
