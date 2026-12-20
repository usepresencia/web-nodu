/**
 * Testes do formulário de acessos de uma pessoa.
 *
 * @module access-form.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const updateUserAccessAction = vi.fn();
const archiveUserAction = vi.fn();
vi.mock('@/actions/users', () => ({ updateUserAccessAction, archiveUserAction }));
vi.mock('../../_components/action-feedback', async importOriginal => {
    const actual = await importOriginal<typeof import('../../_components/action-feedback')>();
    return { ActionFeedback: vi.fn(actual.ActionFeedback) };
});

const { AccessForm } = await import('./access-form');
const { ActionFeedback } = await import('../../_components/action-feedback');

/** Empresa da sessão em que a página foi aberta. */
const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';

const ID = '6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d01';
const IDENTITY = '0b1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d99';
const person = {
    id: ID,
    email: 'ana@presencia.com.br',
    name: 'Ana',
    roles: ['sales' as const],
    active: true,
    archivedAt: null,
    hiddenScreens: ['financial' as const],
    identityId: IDENTITY,
};

describe('AccessForm', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('RF-009: salva papéis, situação e telas ocultas', async () => {
        updateUserAccessAction.mockResolvedValue({ ok: true, message: 'Acessos salvos.' });
        render(<AccessForm user={person} workspaceId={WS} />);
        expect(screen.getByRole('heading', { name: 'Acessos de Ana' })).toBeTruthy();
        expect(
            (screen.getByLabelText('Comercial', { selector: '[name=roles]' }) as HTMLInputElement)
                .checked,
        ).toBe(true);
        expect((screen.getByLabelText('Financeiro') as HTMLInputElement).checked).toBe(true);
        expect((screen.getByLabelText('Ativa') as HTMLInputElement).checked).toBe(true);

        fireEvent.click(screen.getByLabelText('Proprietário'));
        fireEvent.click(screen.getByLabelText('Ativa'));
        fireEvent.click(
            screen.getByLabelText('Tráfego pago', { selector: '[name=hiddenScreens]' }),
        );
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));

        await waitFor(() => expect(updateUserAccessAction).toHaveBeenCalled());
        // O identityId não vai no envio: a ação o busca na api-nodu.
        const [id, , sent] = updateUserAccessAction.mock.calls[0] as [string, unknown, FormData];
        expect(id).toBe(ID);
        expect(sent.get('workspaceId')).toBe(WS);
        expect(sent.getAll('roles')).toEqual(['owner', 'sales']);
        expect(sent.get('active')).toBeNull();
        expect(sent.getAll('hiddenScreens')).toEqual(['traffic', 'financial']);
        expect(await screen.findByText('Acessos salvos.')).toBeTruthy();
    });

    it('quem ainda não entrou não tem a caixa Ativa: a situação vem do login central', () => {
        render(<AccessForm user={{ ...person, identityId: null }} workspaceId={WS} />);
        expect(screen.queryByLabelText('Ativa')).toBeNull();
        expect(
            screen.getByText(
                'Esta pessoa ainda não entrou na NODU. A situação poderá ser mudada depois do primeiro acesso.',
            ),
        ).toBeTruthy();
    });

    it('recusa da API mantém as marcações que a pessoa fez', async () => {
        updateUserAccessAction.mockResolvedValue({
            ok: false,
            message: 'Você não pode tirar o seu próprio acesso de proprietário.',
            values: { roles: ['sales'], hiddenScreens: ['financial'] },
        });
        render(<AccessForm user={{ ...person, roles: ['owner'] }} workspaceId={WS} />);
        fireEvent.click(screen.getByLabelText('Ativa'));
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        await screen.findByRole('alert');
        await waitFor(() => {
            expect((screen.getByLabelText('Ativa') as HTMLInputElement).checked).toBe(false);
            expect(
                (
                    screen.getByLabelText('Comercial', {
                        selector: '[name=roles]',
                    }) as HTMLInputElement
                ).checked,
            ).toBe(true);
        });
    });

    it('RN-007: mostra a recusa da API ao tirar o próprio proprietário', async () => {
        updateUserAccessAction.mockResolvedValue({
            ok: false,
            message: 'Você não pode tirar o seu próprio acesso de proprietário.',
        });
        render(<AccessForm user={{ ...person, roles: ['owner'] }} workspaceId={WS} />);
        fireEvent.click(screen.getByLabelText('Proprietário'));
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        expect((await screen.findByRole('alert')).textContent).toBe(
            'Você não pode tirar o seu próprio acesso de proprietário.',
        );
    });

    it('RF-061: arquivar pede confirmação antes de chamar a ação', async () => {
        archiveUserAction.mockResolvedValue({ ok: true });
        render(<AccessForm user={person} workspaceId={WS} />);
        fireEvent.click(screen.getByText('Arquivar pessoa'));
        expect(
            screen.getByText('Arquivar Ana? Ela deixa de entrar na NODU e sai da lista.'),
        ).toBeTruthy();
        expect(archiveUserAction).not.toHaveBeenCalled();

        expect(screen.getByText('Arquivar pessoa').closest('details')?.open).toBe(true);
        fireEvent.click(screen.getByText('Arquivar pessoa'));
        expect(screen.getByText('Arquivar pessoa').closest('details')?.open).toBe(false);
        fireEvent.click(screen.getByText('Arquivar pessoa'));
        fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
        await waitFor(() => expect(archiveUserAction).toHaveBeenCalledTimes(1));
        expect(archiveUserAction.mock.calls[0]).toEqual([ID, null, expect.any(FormData)]);
    });

    it('mostra só a falha da última operação: salvar com êxito apaga a recusa de arquivar', async () => {
        archiveUserAction.mockResolvedValue({ ok: false, message: 'Não foi possível arquivar.' });
        updateUserAccessAction.mockResolvedValue({ ok: true, message: 'Acessos salvos.' });
        render(<AccessForm user={person} workspaceId={WS} />);
        fireEvent.click(screen.getByText('Arquivar pessoa'));
        fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
        expect((await screen.findByRole('alert')).textContent).toBe('Não foi possível arquivar.');

        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        await screen.findByText('Acessos salvos.');
        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('o retorno da última operação aparece pelo ActionFeedback', async () => {
        const refused = { ok: false, message: 'Falha ao salvar.' };
        updateUserAccessAction.mockResolvedValue(refused);
        render(<AccessForm user={person} workspaceId={WS} />);
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        await screen.findByRole('alert');
        expect(vi.mocked(ActionFeedback).mock.lastCall?.[0]).toEqual({ state: refused });
    });

    it('a falha mais recente vence a anterior', async () => {
        updateUserAccessAction.mockResolvedValue({ ok: false, message: 'Falha ao salvar.' });
        archiveUserAction.mockResolvedValue({ ok: false, message: 'Falha ao arquivar.' });
        render(<AccessForm user={person} workspaceId={WS} />);
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        expect((await screen.findByRole('alert')).textContent).toBe('Falha ao salvar.');
        fireEvent.click(screen.getByText('Arquivar pessoa'));
        fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
        await waitFor(() =>
            expect(screen.getByRole('alert').textContent).toBe('Falha ao arquivar.'),
        );
    });

    it('o botão Salvar fica desabilitado enquanto a ação roda', async () => {
        let finish: (value: { ok: true }) => void = () => undefined;
        updateUserAccessAction.mockReturnValue(
            new Promise(resolve => {
                finish = resolve;
            }),
        );
        render(<AccessForm user={person} workspaceId={WS} />);
        const button = screen.getByRole('button', { name: 'Salvar' }) as HTMLButtonElement;
        fireEvent.click(button);
        await waitFor(() => expect(button.disabled).toBe(true));
        finish({ ok: true });
        await waitFor(() => expect(button.disabled).toBe(false));
    });

    it('RN-007: recusa ao arquivar a si mesmo aparece no topo', async () => {
        archiveUserAction.mockResolvedValue({
            ok: false,
            message: 'Você não pode tirar o seu próprio acesso de proprietário.',
        });
        render(<AccessForm user={person} workspaceId={WS} />);
        fireEvent.click(screen.getByText('Arquivar pessoa'));
        fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
        expect((await screen.findByRole('alert')).textContent).toContain('próprio acesso');
    });
    it('eco recusado conserva múltiplos valores e a desmarcação de todos os salvos', async () => {
        updateUserAccessAction.mockResolvedValue({
            ok: false,
            message: 'Revise os acessos.',
            values: { roles: ['strategy', 'performance'], hiddenScreens: [] },
        });
        render(<AccessForm user={person} workspaceId={WS} />);
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        await screen.findByRole('alert');
        expect(
            (screen.getByLabelText('Comercial', { selector: '[name=roles]' }) as HTMLInputElement)
                .checked,
        ).toBe(false);
        expect(
            (screen.getByLabelText('Estratégico', { selector: '[name=roles]' }) as HTMLInputElement)
                .checked,
        ).toBe(true);
        expect(
            (
                screen.getByLabelText('Tráfego pago', {
                    selector: '[name=roles]',
                }) as HTMLInputElement
            ).checked,
        ).toBe(true);
        expect((screen.getByLabelText('Financeiro') as HTMLInputElement).checked).toBe(false);
        expect((screen.getByLabelText('Ativa') as HTMLInputElement).checked).toBe(false);
    });
});
