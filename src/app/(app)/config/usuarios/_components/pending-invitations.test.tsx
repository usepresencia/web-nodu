/**
 * Testes da lista de convites pendentes.
 *
 * @module pending-invitations.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const resendInvitationAction = vi.fn();
const cancelInvitationAction = vi.fn();
vi.mock('@/actions/users', () => ({ resendInvitationAction, cancelInvitationAction }));

const { PendingInvitations } = await import('./pending-invitations');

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
        render(<PendingInvitations invitations={[INVITATION]} />);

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
        render(<PendingInvitations invitations={[INVITATION]} />);

        fireEvent.click(screen.getByRole('button', { name: 'Reenviar' }));
        await screen.findByRole('status');

        fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
        expect((await screen.findByRole('alert')).textContent).toBe('Não foi possível cancelar.');
        expect(screen.queryByRole('status')).toBeNull();
    });
});
