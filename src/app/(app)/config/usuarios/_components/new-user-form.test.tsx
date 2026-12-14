/**
 * Testes do formulário de cadastro de pessoa.
 *
 * @module new-user-form.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const registerUserAction = vi.fn();
vi.mock('@/actions/users', () => ({ registerUserAction }));

const { NewUserForm } = await import('./new-user-form');

describe('NewUserForm', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('RF-008: cadastro válido chama a API e mostra a orientação de primeiro acesso', async () => {
        registerUserAction.mockResolvedValue({ ok: true });
        render(<NewUserForm />);
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Bia' } });
        fireEvent.change(screen.getByLabelText('E-mail'), {
            target: { value: 'bia@presencia.com.br' },
        });
        fireEvent.click(screen.getByLabelText('Comercial'));
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));
        await waitFor(() =>
            expect(
                screen.getByText(
                    'Pessoa cadastrada. Peça para ela entrar pelo login da Presencia e usar "Esqueci minha senha" no primeiro acesso.',
                ),
            ).toBeTruthy(),
        );
        const sent = registerUserAction.mock.calls[0]![1] as FormData;
        expect(sent.get('name')).toBe('Bia');
        expect(sent.getAll('roles')).toEqual(['sales']);
        expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('');
    });

    it('erro de campo aparece junto do campo', async () => {
        registerUserAction.mockResolvedValue({
            ok: false,
            message: 'Dados inválidos',
            fieldErrors: { email: ['E-mail inválido'] },
        });
        render(<NewUserForm />);
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Bia' } });
        fireEvent.change(screen.getByLabelText('E-mail'), {
            target: { value: 'bia@presencia.com.br' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

        const error = await screen.findByText('E-mail inválido');
        expect(screen.getByLabelText('E-mail').getAttribute('aria-describedby')).toBe(error.id);
    });

    it('erro sem campo (conflito) aparece no topo do formulário', async () => {
        registerUserAction.mockResolvedValue({
            ok: false,
            message: 'Já existe um perfil com este e-mail. Fale com o administrador.',
        });
        render(<NewUserForm />);
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Bia' } });
        fireEvent.change(screen.getByLabelText('E-mail'), {
            target: { value: 'bia@presencia.com.br' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

        expect((await screen.findByRole('alert')).textContent).toBe(
            'Já existe um perfil com este e-mail. Fale com o administrador.',
        );
    });
});
