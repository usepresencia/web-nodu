/**
 * Testes do formulário da identidade da empresa.
 *
 * @module brand-form.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const saveSettingAction = vi.fn();
vi.mock('@/actions/settings', () => ({ saveSettingAction }));

const { BrandForm } = await import('./brand-form');

const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const brand = { agency: 'Clínica Aurora', contact: 'aurora@x.com' };
const CONFLICT = 'Alguém alterou isto enquanto você editava. Recarregue para ver a versão atual.';

const FOLLOWS = 'O nome segue o da empresa no login central. Ao salvar, os valores ficam fixos.';

const renderForm = (isDefault = false) =>
    render(<BrandForm workspaceId={WS} brand={brand} version={3} isDefault={isDefault} />);

describe('BrandForm', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('mostra a marca atual e envia a chave, a versão lida e a empresa', async () => {
        saveSettingAction.mockResolvedValue({ ok: true, message: 'Alterações salvas.' });
        renderForm();
        expect((screen.getByLabelText('Nome da agência') as HTMLInputElement).value).toBe(
            'Clínica Aurora',
        );
        fireEvent.change(screen.getByLabelText('Contato'), { target: { value: 'novo@x.com' } });
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        expect((await screen.findByRole('status')).textContent).toBe('Alterações salvas.');
        const sent = saveSettingAction.mock.calls[0]![1] as FormData;
        expect(sent.get('key')).toBe('brand');
        expect(sent.get('version')).toBe('3');
        expect(sent.get('workspaceId')).toBe(WS);
        expect(sent.get('agency')).toBe('Clínica Aurora');
        expect(sent.get('contact')).toBe('novo@x.com');
    });

    it('seguindo o padrão: avisa que o nome vem do login central e que salvar fixa os valores', () => {
        renderForm(true);
        expect(screen.getByText(FOLLOWS)).toBeTruthy();
    });

    it('com valor gravado: não mostra o aviso do padrão', () => {
        renderForm();
        expect(screen.queryByText(FOLLOWS)).toBeNull();
    });

    it('erro de validação aparece junto do campo e mantém o digitado', async () => {
        saveSettingAction.mockResolvedValue({
            ok: false,
            message: 'Revise as informações e tente novamente.',
            fieldErrors: { agency: ['O nome da agência precisa ter de 2 a 60 caracteres.'] },
            values: { agency: ['A'], contact: ['x@y.z'] },
        });
        renderForm();
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        expect(
            await screen.findByText('O nome da agência precisa ter de 2 a 60 caracteres.'),
        ).toBeTruthy();
        const field = screen.getByLabelText('Nome da agência') as HTMLInputElement;
        expect(field.getAttribute('aria-invalid')).toBe('true');
        expect(field.value).toBe('A');
    });

    it('conflito mostra o aviso', async () => {
        saveSettingAction.mockResolvedValue({ ok: false, message: CONFLICT });
        renderForm();
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        expect((await screen.findByRole('alert')).textContent).toBe(CONFLICT);
    });
});
