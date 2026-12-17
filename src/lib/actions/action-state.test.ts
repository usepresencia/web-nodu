/**
 * Testes do estado e dos utilitários comuns das Server Actions de escrita.
 *
 * @module action-state.test
 * @author presencia.com.br
 */
import { ApiError } from '@/lib/api/errors';
import { makeMe } from '@/lib/test/make-me';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const requireRoles = vi.fn();
const unstable_rethrow = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('next/navigation', () => ({ unstable_rethrow }));
vi.mock('@/lib/correlation', () => ({ currentCorrelationId: async () => 'req-12345678' }));

const { echo, failure, formText, formVersion, INVALID_RECORD, INVALID_VERSION, staleCompany } =
    await import('./action-state');

const formOf = (entries: [string, string | Blob][]) => {
    const form = new FormData();
    for (const [key, value] of entries) form.append(key, value);
    return form;
};

describe('formText', () => {
    it('devolve o texto do campo, e vazio quando falta ou não é texto', () => {
        const form = formOf([
            ['name', 'Ana'],
            ['file', new Blob(['x'])],
        ]);
        expect(formText(form, 'name')).toBe('Ana');
        expect(formText(form, 'missing')).toBe('');
        expect(formText(form, 'file')).toBe('');
    });
});

describe('formVersion', () => {
    it.each([
        ['0', 0],
        ['7', 7],
        [String(Number.MAX_SAFE_INTEGER), Number.MAX_SAFE_INTEGER],
    ])('"%s" vale %s', (text, version) => {
        expect(formVersion(formOf([['v', text]]), 'v')).toBe(version);
    });

    it.each(['', '-1', '1.5', '1e3', ' 2', 'abc', String(Number.MAX_SAFE_INTEGER + 1)])(
        '"%s" não é versão',
        text => {
            expect(formVersion(formOf([['v', text]]), 'v')).toBeNull();
        },
    );

    it('campo ausente não é versão', () => {
        expect(formVersion(new FormData(), 'v')).toBeNull();
    });
});

describe('echo', () => {
    it('agrupa os textos por campo, com os repetidos em lista, e deixa os arquivos de fora', () => {
        const form = formOf([
            ['roles', 'owner'],
            ['roles', 'sales'],
            ['name', 'Ana'],
            ['file', new Blob(['x'])],
        ]);
        expect(echo(form)).toEqual({ roles: ['owner', 'sales'], name: ['Ana'] });
    });
});

describe('failure', () => {
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });
    afterEach(() => {
        vi.restoreAllMocks();
        vi.clearAllMocks();
    });

    it('deixa o Next tratar o redirect e o notFound', async () => {
        const thrown = new Error('NEXT_REDIRECT');
        unstable_rethrow.mockImplementation(() => {
            throw thrown;
        });
        await expect(failure(thrown, 'salvar')).rejects.toBe(thrown);
        unstable_rethrow.mockReset();
    });

    it('erro da API: mensagem e erros por campo', async () => {
        const error = new ApiError(400, 'VALIDATION_ERROR', 'Dados inválidos.', {
            name: ['Obrigatório.'],
        });
        expect(await failure(error, 'salvar')).toEqual({
            ok: false,
            message: 'Dados inválidos.',
            fieldErrors: { name: ['Obrigatório.'] },
        });
    });

    it('código sem erros por campo vai para o campo indicado em fieldOf', async () => {
        const error = new ApiError(400, 'SETTING_INVALID', 'Valor inválido.');
        expect(await failure(error, 'salvar', undefined, { SETTING_INVALID: 'agency' })).toEqual({
            ok: false,
            message: 'Valor inválido.',
            fieldErrors: { agency: ['Valor inválido.'] },
        });
    });

    it('sem campo para o código nem erros por campo, só a mensagem', async () => {
        expect(await failure(new ApiError(409, 'CONFLICT', 'Conflito.'), 'salvar')).toEqual({
            ok: false,
            message: 'Conflito.',
        });
    });

    it('guarda o que foi enviado para o formulário manter os valores', async () => {
        const form = formOf([['name', 'Ana']]);
        expect(await failure(new ApiError(409, 'CONFLICT', 'Conflito.'), 'salvar', form)).toEqual({
            ok: false,
            message: 'Conflito.',
            values: { name: ['Ana'] },
        });
    });

    it('resposta fora do contrato e erro inesperado viram a mensagem genérica, sem o detalhe', async () => {
        const generic = {
            ok: false,
            message: 'Não foi possível concluir esta operação.',
        };
        const invalid = new ApiError(502, 'INVALID_RESPONSE', 'GET /config: campo x ausente');
        expect(await failure(invalid, 'salvar')).toEqual(generic);
        expect(await failure(new TypeError('segredo'), 'salvar')).toEqual(generic);
        expect(await failure('texto', 'salvar')).toEqual(generic);
        const lines = vi.mocked(console.error).mock.calls.map(([line]) => JSON.parse(String(line)));
        expect(lines).toContainEqual({
            level: 'error',
            message: 'Falha ao salvar',
            correlationId: 'req-12345678',
            errorName: 'TypeError',
        });
        expect(lines).toContainEqual({
            level: 'error',
            message: 'Falha ao salvar',
            correlationId: 'req-12345678',
            errorName: 'string',
        });
        expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain('segredo');
    });
});

describe('recusas fixas', () => {
    it('versão e registro inválidos pedem para recarregar a página', () => {
        expect(INVALID_VERSION).toEqual({
            ok: false,
            message: 'Versão inválida. Recarregue a página.',
        });
        expect(INVALID_RECORD).toEqual({
            ok: false,
            message: 'Registro inválido. Recarregue a página.',
        });
    });
});

describe('staleCompany', () => {
    afterEach(() => vi.clearAllMocks());

    it('exige o proprietário e deixa passar quando a empresa é a da sessão', async () => {
        const me = makeMe(['owner']);
        requireRoles.mockResolvedValue(me);
        expect(await staleCompany(me.workspace.id)).toBeNull();
        expect(requireRoles).toHaveBeenCalledWith('owner');
    });

    it('recusa o envio de uma página aberta em outra empresa', async () => {
        requireRoles.mockResolvedValue(makeMe(['owner']));
        expect(await staleCompany('outra-empresa')).toEqual({
            ok: false,
            message: 'A empresa mudou. Recarregue a página.',
        });
    });
});
