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
vi.mock('../../_components/action-feedback', async importOriginal => {
    const actual = await importOriginal<typeof import('../../_components/action-feedback')>();
    return { ActionFeedback: vi.fn(actual.ActionFeedback) };
});

const { RestoreButton } = await import('./restore-button');
const { ActionFeedback } = await import('../../_components/action-feedback');

/** Empresa da sessão em que a página foi aberta. */
const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';

describe('RestoreButton', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('RF-061: restaurar chama a ação com o id da pessoa e a empresa da página', async () => {
        restoreUserAction.mockResolvedValue({ ok: false, message: 'x' });
        render(<RestoreButton id="abc" name="Ana" workspaceId={WS} />);
        fireEvent.click(screen.getByRole('button', { name: /^Restaurar/ }));
        await waitFor(() => expect(restoreUserAction).toHaveBeenCalled());
        expect(restoreUserAction.mock.calls[0]).toEqual(['abc', null, expect.any(FormData)]);
        expect(restoreUserAction.mock.calls[0][2].get('workspaceId')).toBe(WS);
    });

    it('mostra a mensagem de erro da ação', async () => {
        restoreUserAction.mockResolvedValue({ ok: false, message: 'Pessoa não encontrada.' });
        render(<RestoreButton id="abc" name="Ana" workspaceId={WS} />);
        fireEvent.click(screen.getByRole('button', { name: /^Restaurar/ }));
        expect((await screen.findByRole('alert')).textContent).toBe('Pessoa não encontrada.');
        expect(vi.mocked(ActionFeedback).mock.lastCall?.[0]).toEqual({
            state: { ok: false, message: 'Pessoa não encontrada.' },
        });
    });
});
