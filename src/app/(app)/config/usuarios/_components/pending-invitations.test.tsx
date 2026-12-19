/**
 * Testes da lista de convites pendentes.
 *
 * @module pending-invitations.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const resendInvitationAction = vi.fn();
const cancelInvitationAction = vi.fn();
vi.mock('@/actions/invitations', () => ({ resendInvitationAction, cancelInvitationAction }));

const { PendingInvitations } = await import('./pending-invitations');

/** Empresa da sessão em que a página foi aberta. */
const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';

const INVITATION = {
    id: 'inv-1',
    email: 'ana@nodu.test',
    roleLabel: 'Comercial',
    validity: 'Vale até amanhã',
};

describe('PendingInvitations', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('mostra o resultado da última ação, não o de um cancelamento anterior', async () => {
        cancelInvitationAction.mockResolvedValue({
            ok: false,
            message: 'Não foi possível cancelar.',
        });
        resendInvitationAction.mockResolvedValue({ ok: true, message: 'Convite reenviado.' });
        render(<PendingInvitations invitations={[INVITATION]} workspaceId={WS} />);

        fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
        expect((await screen.findByRole('alert')).textContent).toBe('Não foi possível cancelar.');

        fireEvent.click(screen.getByRole('button', { name: 'Reenviar' }));
        await waitFor(() =>
            expect(screen.getByRole('status').textContent).toBe('Convite reenviado.'),
        );
        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('mostra o resultado do cancelamento feito depois de um reenvio', async () => {
        resendInvitationAction.mockResolvedValue({ ok: true, message: 'Convite reenviado.' });
        cancelInvitationAction.mockResolvedValue({
            ok: false,
            message: 'Não foi possível cancelar.',
        });
        render(<PendingInvitations invitations={[INVITATION]} workspaceId={WS} />);

        fireEvent.click(screen.getByRole('button', { name: 'Reenviar' }));
        await screen.findByRole('status');

        fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
        expect((await screen.findByRole('alert')).textContent).toBe('Não foi possível cancelar.');
        expect(screen.queryByRole('status')).toBeNull();
    });

    it('Reenviar e Cancelar enviam a empresa da página', async () => {
        resendInvitationAction.mockResolvedValue({ ok: true, message: 'Convite reenviado.' });
        cancelInvitationAction.mockResolvedValue({ ok: true, message: 'Convite cancelado.' });
        render(<PendingInvitations invitations={[INVITATION]} workspaceId={WS} />);

        fireEvent.click(screen.getByRole('button', { name: 'Reenviar' }));
        await waitFor(() => expect(resendInvitationAction).toHaveBeenCalled());
        fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
        await waitFor(() => expect(cancelInvitationAction).toHaveBeenCalled());
        const [resendId, , resent] = resendInvitationAction.mock.calls[0] as [
            string,
            unknown,
            FormData,
        ];
        const [cancelId, , cancelled] = cancelInvitationAction.mock.calls[0] as [
            string,
            unknown,
            FormData,
        ];
        expect([resendId, resent.get('workspaceId')]).toEqual([INVITATION.id, WS]);
        expect([cancelId, cancelled.get('workspaceId')]).toEqual([INVITATION.id, WS]);
    });
    it('limpa erro anterior e ignora resposta lenta do outro formulário', async () => {
        let finishResend: (value: { ok: false; message: string }) => void = () => undefined;
        let finishCancel: (value: { ok: true; message: string }) => void = () => undefined;
        resendInvitationAction.mockReturnValue(
            new Promise(resolve => {
                finishResend = resolve;
            }),
        );
        cancelInvitationAction.mockReturnValue(
            new Promise(resolve => {
                finishCancel = resolve;
            }),
        );
        render(<PendingInvitations invitations={[INVITATION]} workspaceId={WS} />);
        fireEvent.click(screen.getByRole('button', { name: 'Reenviar' }));
        fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
        act(() => {
            finishCancel({ ok: true, message: 'Cancelamento recente.' });
        });
        await act(async () => {
            finishResend({ ok: false, message: 'Reenvio antigo.' });
        });
        expect(screen.queryByText('Reenvio antigo.')).toBeNull();
        expect(screen.getByText('Cancelamento recente.')).toBeTruthy();
        resendInvitationAction.mockReturnValue(
            new Promise(resolve => {
                finishResend = resolve;
            }),
        );
        fireEvent.click(screen.getByRole('button', { name: 'Reenviar' }));
        expect(screen.queryByText('Cancelamento recente.')).toBeNull();
        await act(async () => {
            finishResend({ ok: false, message: 'Nova recusa.' });
        });
        expect(await screen.findByText('Nova recusa.')).toBeTruthy();
    });
});
