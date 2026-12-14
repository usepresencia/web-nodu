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
        await waitFor(() =>
            expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe(''),
        );
    });

    it('o botão Cadastrar fica desabilitado enquanto a ação roda', async () => {
        let finish: (value: { ok: true }) => void = () => undefined;
        registerUserAction.mockReturnValue(
            new Promise(resolve => {
                finish = resolve;
            }),
        );
        render(<NewUserForm />);
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Bia' } });
        fireEvent.change(screen.getByLabelText('E-mail'), {
            target: { value: 'bia@presencia.com.br' },
        });
        const button = screen.getByRole('button', { name: 'Cadastrar' }) as HTMLButtonElement;
        fireEvent.click(button);
        await waitFor(() => expect(button.disabled).toBe(true));
        finish({ ok: true });
        await waitFor(() => expect(button.disabled).toBe(false));
    });

    it('o envio usa a Server Action no atributo action, para postar também sem hidratação', () => {
        const { container } = render(<NewUserForm />);
        const form = container.querySelector('form')!;
        // O React troca a função por este marcador; sem o atributo o navegador faria GET com os dados na URL.
        expect(form.getAttribute('action')).toMatch(/^javascript:/);
        expect(form.hasAttribute('method')).toBe(false);
    });

    it('erro de validação mantém o que a pessoa digitou', async () => {
        registerUserAction.mockResolvedValue({
            ok: false,
            message: 'Dados inválidos',
            fieldErrors: { email: ['E-mail inválido'] },
            values: { name: ['Bia'], email: ['bia@presencia'], roles: ['sales'] },
        });
        render(<NewUserForm />);
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Bia' } });
        fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'bia@presencia' } });
        fireEvent.click(screen.getByLabelText('Comercial'));
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));
        await screen.findByText('E-mail inválido');
        await waitFor(() => {
            expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Bia');
            expect((screen.getByLabelText('E-mail') as HTMLInputElement).value).toBe(
                'bia@presencia',
            );
            expect((screen.getByLabelText('Comercial') as HTMLInputElement).checked).toBe(true);
        });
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
