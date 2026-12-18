/**
 * Testes das ações das regras de prazo.
 *
 * @module deadline-rules.test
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

const {
    archiveDeadlineRuleAction,
    createDeadlineRuleAction,
    unarchiveDeadlineRuleAction,
    updateDeadlineRuleAction,
} = await import('./deadline-rules');

const WS = TEST_COMPANY_ID;
const STALE_WS = '7d2e4c6a-1b3f-4a5c-8e9d-0f1a2b3c4d5e';
const ID = '3c9d1e2f-4a5b-4c6d-8e7f-901a2b3c4d5e';
const CONFLICT = 'Alguém alterou isto enquanto você editava. Recarregue para ver a versão atual.';

const form = (fields: Record<string, string>) => formData(fields, { workspaceId: WS });
const fields = {
    name: 'Passagem',
    offset: '2',
    unit: 'business_hours',
    role: 'strategy',
};

beforeEach(() => {
    vi.clearAllMocks();
    requireRoles.mockResolvedValue(makeMe(['owner']));
    apiSend.mockResolvedValue({});
});

describe('createDeadlineRuleAction', () => {
    it('cadastra a regra com o prazo em número e atualiza a tela', async () => {
        expect(
            await createDeadlineRuleAction(null, form({ event: 'handoff_new', ...fields })),
        ).toEqual({
            ok: true,
            message: 'Regra cadastrada.',
        });
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(apiSend).toHaveBeenCalledWith('/deadline-rules', expect.anything(), {
            method: 'POST',
            body: { event: 'handoff_new', ...fields, offset: 2 },
        });
        expect(revalidatePath).toHaveBeenCalledWith('/config/calendario');
    });

    it('unidade que o evento não aceita mostra o erro junto do campo de unidade', async () => {
        apiSend.mockRejectedValue(
            new ApiError(422, 'SETTING_INVALID', 'Este evento não aceita a unidade escolhida.'),
        );
        expect(
            await createDeadlineRuleAction(
                null,
                form({ event: 'handoff_new', ...fields, unit: 'calendar_days' }),
            ),
        ).toMatchObject({
            ok: false,
            fieldErrors: { unit: ['Este evento não aceita a unidade escolhida.'] },
            values: { unit: ['calendar_days'] },
        });
    });

    it('prazo que não é número segue para a API, que devolve o erro do campo', async () => {
        apiSend.mockRejectedValue(
            new ApiError(400, 'VALIDATION_ERROR', 'Dados inválidos.', {
                offset: ['Informe o prazo como número inteiro.'],
            }),
        );
        const state = await createDeadlineRuleAction(
            null,
            form({ event: 'handoff_new', ...fields, offset: 'abc' }),
        );
        expect(apiSend.mock.calls[0]![2].body.offset).toBeNaN();
        expect(state).toMatchObject({
            ok: false,
            fieldErrors: { offset: ['Informe o prazo como número inteiro.'] },
        });
    });

    it('empresa trocada em outra aba é recusada sem gravar', async () => {
        expect(await createDeadlineRuleAction(null, form({ workspaceId: STALE_WS }))).toMatchObject(
            {
                ok: false,
            },
        );
        expect(apiSend).not.toHaveBeenCalled();
    });
});

describe('updateDeadlineRuleAction', () => {
    const data = (overrides: Record<string, string> = {}) =>
        form({ id: ID, version: '3', ...fields, active: 'on', ...overrides });

    it('grava o valor completo com a versão lida', async () => {
        expect(await updateDeadlineRuleAction(null, data())).toEqual({
            ok: true,
            message: 'Alterações salvas.',
        });
        expect(apiSend).toHaveBeenCalledWith(`/deadline-rules/${ID}`, expect.anything(), {
            method: 'PATCH',
            body: { ...fields, offset: 2, active: true, version: 3 },
        });
        expect(revalidatePath).toHaveBeenCalledWith('/config/calendario');
    });

    it('caixa desmarcada vira regra fora de uso', async () => {
        const unchecked = data();
        unchecked.delete('active');
        await updateDeadlineRuleAction(null, unchecked);
        expect(apiSend.mock.calls[0]![2].body.active).toBe(false);
    });

    it('conflito devolve o aviso e não revalida a tela', async () => {
        apiSend.mockRejectedValue(new ApiError(409, 'CONFLICT', CONFLICT));
        expect(await updateDeadlineRuleAction(null, data())).toMatchObject({
            ok: false,
            message: CONFLICT,
        });
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('id vazio e versão inválida são recusados sem chamar a API', async () => {
        expect(await updateDeadlineRuleAction(null, data({ id: '' }))).toMatchObject({ ok: false });
        expect(await updateDeadlineRuleAction(null, data({ version: '-1' }))).toMatchObject({
            ok: false,
        });
        expect(apiSend).not.toHaveBeenCalled();
    });
});

describe('archiveDeadlineRuleAction e unarchiveDeadlineRuleAction', () => {
    it('arquivam e desarquivam pelo id', async () => {
        await archiveDeadlineRuleAction(null, form({ id: ID }));
        await unarchiveDeadlineRuleAction(null, form({ id: ID }));
        expect(apiSend).toHaveBeenNthCalledWith(
            1,
            `/deadline-rules/${ID}/archive`,
            expect.anything(),
            { method: 'POST' },
        );
        expect(apiSend).toHaveBeenNthCalledWith(
            2,
            `/deadline-rules/${ID}/unarchive`,
            expect.anything(),
            { method: 'POST' },
        );
    });
});
