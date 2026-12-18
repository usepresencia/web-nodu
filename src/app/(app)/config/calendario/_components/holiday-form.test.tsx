/**
 * Testes do formulário de feriado da empresa.
 *
 * @module holiday-form.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const createHolidayAction = vi.fn();
const renameHolidayAction = vi.fn();
vi.mock('@/actions/holidays', () => ({ createHolidayAction, renameHolidayAction }));

const { HolidayForm } = await import('./holiday-form');

const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const ID = '3c9d1e2f-4a5b-4c6d-8e7f-901a2b3c4d5e';
const NATIONAL = 'Esta data já é feriado nacional.';

describe('HolidayForm', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('incluir em data nacional mostra o erro junto do campo de data e mantém o digitado', async () => {
        createHolidayAction.mockResolvedValue({
            ok: false,
            message: NATIONAL,
            fieldErrors: { date: [NATIONAL] },
            values: { date: ['2026-09-07'], name: ['Teste'] },
        });
        render(<HolidayForm workspaceId={WS} />);
        fireEvent.change(screen.getByLabelText('Data'), { target: { value: '2026-09-07' } });
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Teste' } });
        fireEvent.click(screen.getByRole('button', { name: 'Incluir feriado' }));
        const messages = await screen.findAllByText(NATIONAL);
        expect(messages.some(message => message.id === 'date-error')).toBe(true);
        const date = screen.getByLabelText('Data') as HTMLInputElement;
        expect(date.getAttribute('aria-invalid')).toBe('true');
        expect(date.getAttribute('aria-describedby')).toContain('date-error');
        expect(date.value).toBe('2026-09-07');
        expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Teste');
    });

    it('envia a data, o nome e a empresa', async () => {
        createHolidayAction.mockResolvedValue({ ok: true, message: 'Feriado incluído.' });
        render(<HolidayForm workspaceId={WS} />);
        fireEvent.change(screen.getByLabelText('Data'), { target: { value: '2026-03-19' } });
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Aniversário' } });
        fireEvent.click(screen.getByRole('button', { name: 'Incluir feriado' }));
        expect((await screen.findByRole('status')).textContent).toBe('Feriado incluído.');
        const sent = createHolidayAction.mock.calls[0]![1] as FormData;
        expect(sent.get('date')).toBe('2026-03-19');
        expect(sent.get('name')).toBe('Aniversário');
        expect(sent.get('workspaceId')).toBe(WS);
    });

    it('editar leva só o nome, com o id do feriado', async () => {
        renameHolidayAction.mockResolvedValue({ ok: true, message: 'Alterações salvas.' });
        render(
            <HolidayForm
                workspaceId={WS}
                holiday={{
                    id: ID,
                    date: '2026-03-19',
                    name: 'Aniversário da cidade',
                    national: false,
                    archivedAt: null,
                }}
            />,
        );
        expect(screen.queryByLabelText('Data')).toBeNull();
        fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Outro nome' } });
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        await screen.findByRole('status');
        const sent = renameHolidayAction.mock.calls[0]![1] as FormData;
        expect(sent.get('id')).toBe(ID);
        expect(sent.get('name')).toBe('Outro nome');
    });
});
