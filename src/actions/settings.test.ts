/**
 * Testes da ação que grava a marca e o checklist da empresa.
 *
 * @module settings.test
 * @author presencia.com.br
 */
import { formData } from '@/lib/test/form-data';
import { TEST_COMPANY_ID } from '@/lib/test/ids';
import { makeMe } from '@/lib/test/make-me';

import { ApiError } from '@/lib/api/errors';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const requireRoles = vi.fn();
const apiSend = vi.fn();
const revalidatePath = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('@/lib/api/client', () => ({ apiSend }));
vi.mock('next/cache', () => ({ revalidatePath }));

const { saveBrandAction, saveChecklistAction, saveBusinessHoursAction } =
    await import('./settings');

const WS = TEST_COMPANY_ID;
const STALE_WS = '7d2e4c6a-1b3f-4a5c-8e9d-0f1a2b3c4d5e';
const CONFLICT = 'Alguém alterou isto enquanto você editava. Recarregue para ver a versão atual.';

const form = (fields: Record<string, string>) =>
    formData(fields, { workspaceId: WS, version: '3' });
const brandForm = (overrides: Record<string, string> = {}) =>
    form({ agency: '  Clínica Aurora ', contact: 'aurora@x.com', ...overrides });
const hoursForm = (overrides: Record<string, string> = {}) =>
    form({ start: '08:00', end: '18:00', ...overrides });
const checklistForm = (overrides: Record<string, string> = {}) =>
    form({ text: 'ssl | SSL ativo\nPixel', ...overrides });

beforeEach(() => {
    vi.clearAllMocks();
    requireRoles.mockResolvedValue(makeMe(['owner']));
    apiSend.mockResolvedValue({ value: {}, version: 4 });
});

describe('actions especializadas de configuração', () => {
    it('grava a marca aparada, com a versão lida, e avisa o sucesso', async () => {
        expect(await saveBrandAction(null, brandForm())).toEqual({
            ok: true,
            message: 'Alterações salvas.',
        });
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(apiSend).toHaveBeenCalledWith('/config/brand', expect.anything(), {
            method: 'PUT',
            body: { value: { agency: 'Clínica Aurora', contact: 'aurora@x.com' }, version: 3 },
        });
        expect(revalidatePath).toHaveBeenCalledWith('/config/empresa');
    });

    it('grava o checklist como texto, sem converter, e atualiza a tela do checklist', async () => {
        await saveChecklistAction(null, checklistForm());
        expect(apiSend).toHaveBeenCalledWith('/config/publication_checklist', expect.anything(), {
            method: 'PUT',
            body: { text: 'ssl | SSL ativo\nPixel', version: 3 },
        });
        expect(revalidatePath).toHaveBeenCalledWith('/config/checklist');
    });

    it('grava o expediente e atualiza a tela do calendário', async () => {
        expect(await saveBusinessHoursAction(null, hoursForm())).toEqual({
            ok: true,
            message: 'Alterações salvas.',
        });
        expect(apiSend).toHaveBeenCalledWith('/config/business_hours', expect.anything(), {
            method: 'PUT',
            body: { value: { start: '08:00', end: '18:00' }, version: 3 },
        });
        expect(revalidatePath).toHaveBeenCalledWith('/config/calendario');
    });

    it('o erro do expediente (início depois do fim) fica junto do campo de fim, com o digitado', async () => {
        apiSend.mockRejectedValue(
            new ApiError(422, 'VALUE_INVALID', 'O início do expediente deve ser anterior ao fim.'),
        );
        expect(await saveBusinessHoursAction(null, hoursForm({ start: '19:00' }))).toMatchObject({
            ok: false,
            fieldErrors: { end: ['O início do expediente deve ser anterior ao fim.'] },
            values: { start: ['19:00'], end: ['18:00'] },
        });
    });

    it('marca inválida mostra o erro no campo, sem chamar a API, e devolve o digitado', async () => {
        const state = await saveBrandAction(
            null,
            brandForm({ agency: 'A', contact: 'x'.repeat(61) }),
        );
        expect(state).toMatchObject({
            ok: false,
            fieldErrors: {
                agency: ['O nome da agência precisa ter de 2 a 60 caracteres.'],
                contact: ['O contato pode ter até 60 caracteres.'],
            },
            values: { agency: ['A'] },
        });
        expect(apiSend).not.toHaveBeenCalled();
    });

    it('o erro do parser do checklist fica junto do campo de texto, com o texto digitado', async () => {
        apiSend.mockRejectedValue(new ApiError(422, 'VALUE_INVALID', 'Item repetido: "dominio".'));
        const state = await saveChecklistAction(null, checklistForm({ text: 'Domínio\ndominio' }));
        expect(state).toMatchObject({
            ok: false,
            message: 'Item repetido: "dominio".',
            fieldErrors: { text: ['Item repetido: "dominio".'] },
            values: { text: ['Domínio\ndominio'] },
        });
    });

    it('conflito de versão devolve o aviso da API e não revalida a tela', async () => {
        apiSend.mockRejectedValue(new ApiError(409, 'CONFLICT', CONFLICT));
        expect(await saveBrandAction(null, brandForm())).toMatchObject({
            ok: false,
            message: CONFLICT,
        });
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('empresa trocada em outra aba é recusada sem gravar', async () => {
        expect(await saveBrandAction(null, brandForm({ workspaceId: STALE_WS }))).toEqual({
            ok: false,
            message: 'A empresa mudou. Recarregue a página.',
        });
        expect(apiSend).not.toHaveBeenCalled();
    });

    it('versão inválida é recusada sem chamar a API', async () => {
        expect(await saveBrandAction(null, brandForm({ version: '-1' }))).toMatchObject({
            ok: false,
        });
        expect(apiSend).not.toHaveBeenCalled();
    });

    it('falha inesperada vira mensagem genérica', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        apiSend.mockRejectedValue(new Error('boom'));
        expect(await saveBrandAction(null, brandForm())).toMatchObject({
            ok: false,
            message: 'Não foi possível concluir esta operação.',
        });
    });
});

it('erro aninhado value do expediente aparece no controle real', async () => {
    apiSend.mockRejectedValue(
        new ApiError(400, 'VALIDATION_ERROR', 'Revise.', { value: ['Horário inválido.'] }),
    );
    expect(await saveBusinessHoursAction(null, hoursForm())).toMatchObject({
        ok: false,
        fieldErrors: { end: ['Horário inválido.'] },
    });
});
it('checklist em branco na versão zero grava texto vazio sem inventar itens', async () => {
    await saveChecklistAction(null, checklistForm({ text: '', version: '0' }));
    expect(apiSend).toHaveBeenCalledWith('/config/publication_checklist', expect.anything(), {
        method: 'PUT',
        body: { text: '', version: 0 },
    });
});

it.each([saveBrandAction, saveChecklistAction, saveBusinessHoursAction])(
    'actions especializadas recusam empresa antiga e versão insegura',
    async action => {
        expect(await action(null, form({ workspaceId: STALE_WS }))).toEqual({
            ok: false,
            message: 'A empresa mudou. Recarregue a página.',
        });
        expect(await action(null, form({ version: '9007199254740993' }))).toMatchObject({
            ok: false,
        });
        expect(apiSend).not.toHaveBeenCalled();
    },
);
