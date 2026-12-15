/**
 * Testes do botão de restaurar pessoa arquivada.
 *
 * @module restore-button.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const restoreUserAction = vi.fn();
vi.mock('@/actions/users', () => ({ restoreUserAction }));

const { RestoreButton } = await import('./restore-button');

describe('RestoreButton', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('RF-061: restaurar chama a ação com o id da pessoa', async () => {
        restoreUserAction.mockResolvedValue({ ok: false, message: 'x' });
        render(<RestoreButton id="abc" identityId="idt" name="Ana" />);
        fireEvent.click(screen.getByRole('button', { name: 'Restaurar' }));
        await waitFor(() => expect(restoreUserAction).toHaveBeenCalled());
        expect(restoreUserAction.mock.calls[0]).toEqual(['abc', 'idt']);
    });

    it('mostra a mensagem de erro da ação', async () => {
        restoreUserAction.mockResolvedValue({ ok: false, message: 'Pessoa não encontrada.' });
        render(<RestoreButton id="abc" identityId={null} name="Ana" />);
        fireEvent.click(screen.getByRole('button', { name: 'Restaurar' }));
        expect((await screen.findByRole('alert')).textContent).toBe('Pessoa não encontrada.');
    });
});
