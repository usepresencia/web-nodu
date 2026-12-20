/**
 * Testes do formulário do expediente.
 *
 * @module business-hours-form.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const saveBusinessHoursAction = vi.fn();
vi.mock('@/actions/settings', () => ({ saveBusinessHoursAction }));

const { BusinessHoursForm } = await import('./business-hours-form');

const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const ORDER = 'O início do expediente deve ser anterior ao fim.';

const renderForm = () =>
    render(
        <BusinessHoursForm workspaceId={WS} hours={{ start: '08:00', end: '18:00' }} version={2} />,
    );

describe('BusinessHoursForm', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('mostra o expediente atual e envia a chave, a versão lida e a empresa', async () => {
        saveBusinessHoursAction.mockResolvedValue({ ok: true, message: 'Alterações salvas.' });
        renderForm();
        expect((screen.getByLabelText('Início') as HTMLInputElement).value).toBe('08:00');
        fireEvent.change(screen.getByLabelText('Fim'), { target: { value: '17:30' } });
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        expect((await screen.findByRole('status')).textContent).toBe('Alterações salvas.');
        const sent = saveBusinessHoursAction.mock.calls[0]![1] as FormData;
        expect(sent.has('key')).toBe(false);
        expect(sent.get('version')).toBe('2');
        expect(sent.get('workspaceId')).toBe(WS);
        expect(sent.get('start')).toBe('08:00');
        expect(sent.get('end')).toBe('17:30');
    });

    it('início depois do fim mostra o erro junto do campo de fim e mantém o digitado', async () => {
        saveBusinessHoursAction.mockResolvedValue({
            ok: false,
            message: ORDER,
            fieldErrors: { end: [ORDER] },
            values: { start: ['19:00'], end: ['18:00'] },
        });
        renderForm();
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        const messages = await screen.findAllByText(ORDER);
        expect(messages.some(message => message.id === 'end-error')).toBe(true);
        const end = screen.getByLabelText('Fim') as HTMLInputElement;
        expect(end.getAttribute('aria-invalid')).toBe('true');
        expect(end.getAttribute('aria-describedby')).toContain('end-error');
        expect((screen.getByLabelText('Início') as HTMLInputElement).value).toBe('19:00');
    });
});
