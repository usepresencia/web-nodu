/**
 * Testes do formulário de convite.
 *
 * @module new-user-form.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const inviteUserAction = vi.fn();
vi.mock('@/actions/invitations', () => ({ inviteUserAction }));

const { NewUserForm } = await import('./new-user-form');

/** Empresa da sessão em que a página foi aberta. */
const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';

describe('NewUserForm', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('RF-008: convite válido envia o papel escolhido e mostra o resultado da ação', async () => {
        inviteUserAction.mockResolvedValue({ ok: true, message: 'Convite enviado.' });
        render(<NewUserForm workspaceId={WS} />);
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Bia' } });
        fireEvent.change(screen.getByLabelText('E-mail'), {
            target: { value: 'bia@presencia.com.br' },
        });
        fireEvent.click(screen.getByLabelText('Comercial'));
        fireEvent.click(screen.getByRole('button', { name: 'Convidar' }));
        expect((await screen.findByRole('status')).textContent).toBe('Convite enviado.');
        const sent = inviteUserAction.mock.calls[0]![1] as FormData;
        expect(sent.get('name')).toBe('Bia');
        expect(sent.get('workspaceId')).toBe(WS);
        expect(sent.getAll('role')).toEqual(['sales']);
        await waitFor(() =>
            expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe(''),
        );
    });

    it('o botão Convidar fica desabilitado enquanto a ação roda', async () => {
        let finish: (value: { ok: true }) => void = () => undefined;
        inviteUserAction.mockReturnValue(
            new Promise(resolve => {
                finish = resolve;
            }),
        );
        render(<NewUserForm workspaceId={WS} />);
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Bia' } });
        fireEvent.change(screen.getByLabelText('E-mail'), {
            target: { value: 'bia@presencia.com.br' },
        });
        fireEvent.click(screen.getByLabelText('Comercial'));
        const button = screen.getByRole('button', { name: 'Convidar' }) as HTMLButtonElement;
        fireEvent.click(button);
        await waitFor(() => expect(button.disabled).toBe(true));
        finish({ ok: true });
        await waitFor(() => expect(button.disabled).toBe(false));
    });

    it('erro de validação mantém o que a pessoa digitou', async () => {
        inviteUserAction.mockResolvedValue({
            ok: false,
            message: 'Dados inválidos',
            fieldErrors: { email: ['E-mail inválido'] },
            values: { name: ['Bia'], email: ['bia@presencia'], role: ['sales'] },
        });
        render(<NewUserForm workspaceId={WS} />);
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Bia' } });
        fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'bia@presencia' } });
        fireEvent.click(screen.getByLabelText('Comercial'));
        fireEvent.click(screen.getByRole('button', { name: 'Convidar' }));
        await screen.findByText('E-mail inválido');
        await waitFor(() => {
            expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Bia');
            expect((screen.getByLabelText('E-mail') as HTMLInputElement).value).toBe(
                'bia@presencia',
            );
            expect((screen.getByLabelText('Comercial') as HTMLInputElement).checked).toBe(true);
        });
    });

    it('sem papel escolhido o navegador não envia o convite', () => {
        render(<NewUserForm workspaceId={WS} />);
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Bia' } });
        fireEvent.change(screen.getByLabelText('E-mail'), {
            target: { value: 'bia@presencia.com.br' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Convidar' }));
        expect(inviteUserAction).not.toHaveBeenCalled();
        expect((screen.getByLabelText('Comercial') as HTMLInputElement).required).toBe(true);
    });

    it('o papel é um só: escolher outro desmarca o anterior', () => {
        render(<NewUserForm workspaceId={WS} />);
        fireEvent.click(screen.getByLabelText('Comercial'));
        fireEvent.click(screen.getByLabelText('Estratégico'));
        expect((screen.getByLabelText('Comercial') as HTMLInputElement).checked).toBe(false);
        expect((screen.getByLabelText('Estratégico') as HTMLInputElement).checked).toBe(true);
    });

    it('erro de campo aparece junto do campo', async () => {
        inviteUserAction.mockResolvedValue({
            ok: false,
            message: 'Dados inválidos',
            fieldErrors: { email: ['E-mail inválido'] },
        });
        render(<NewUserForm workspaceId={WS} />);
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Bia' } });
        fireEvent.change(screen.getByLabelText('E-mail'), {
            target: { value: 'bia@presencia.com.br' },
        });
        fireEvent.click(screen.getByLabelText('Comercial'));
        fireEvent.click(screen.getByRole('button', { name: 'Convidar' }));

        const error = await screen.findByText('E-mail inválido');
        expect(screen.getByLabelText('E-mail').getAttribute('aria-describedby')).toBe(error.id);
    });

    it('erro sem campo (conflito) aparece no topo do formulário', async () => {
        inviteUserAction.mockResolvedValue({
            ok: false,
            message: 'Esta pessoa já tem acesso.',
        });
        render(<NewUserForm workspaceId={WS} />);
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Bia' } });
        fireEvent.change(screen.getByLabelText('E-mail'), {
            target: { value: 'bia@presencia.com.br' },
        });
        fireEvent.click(screen.getByLabelText('Comercial'));
        fireEvent.click(screen.getByRole('button', { name: 'Convidar' }));

        expect((await screen.findByRole('alert')).textContent).toBe('Esta pessoa já tem acesso.');
    });
});
