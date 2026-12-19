/**
 * Testes do botão de arquivar e desarquivar.
 *
 * @module archive-toggle.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ArchiveToggle } from './archive-toggle';

const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const ID = '3c9d1e2f-4a5b-4c6d-8e7f-901a2b3c4d5e';

describe('ArchiveToggle', () => {
    afterEach(() => {
        cleanup();
    });

    it('envia o id e a empresa à ação recebida', async () => {
        const action = vi.fn().mockResolvedValue({ ok: true });
        render(<ArchiveToggle action={action} id={ID} name="Natal" workspaceId={WS} />);
        fireEvent.click(screen.getByRole('button', { name: 'Arquivar Natal' }));
        await vi.waitFor(() => expect(action).toHaveBeenCalled());
        const sent = action.mock.calls[0]![1] as FormData;
        expect(sent.get('id')).toBe(ID);
        expect(sent.get('workspaceId')).toBe(WS);
    });

    it('mostra a recusa da ação', async () => {
        const action = vi
            .fn()
            .mockResolvedValue({ ok: false, message: 'Já existe um feriado nesta data.' });
        render(<ArchiveToggle action={action} id={ID} name="Natal" workspaceId={WS} archived />);
        fireEvent.click(screen.getByRole('button', { name: 'Desarquivar Natal' }));
        expect((await screen.findByRole('alert')).textContent).toBe(
            'Já existe um feriado nesta data.',
        );
    });
    it('usa rótulo e título da restauração preservando o envio', () => {
        render(
            <ArchiveToggle
                action={vi.fn()}
                id={ID}
                name="Ana"
                workspaceId={WS}
                label="Restaurar"
                title="Liberar acesso"
            />,
        );
        const button = screen.getByRole('button', { name: 'Restaurar Ana' });
        expect(button.textContent).toBe('Restaurar');
        expect(button.getAttribute('title')).toBe('Liberar acesso');
    });
});
