/**
 * Testes do aviso de pessoa restaurada.
 *
 * @module restored-notice.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));

const { RestoredNotice } = await import('./restored-notice');

describe('RestoredNotice', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('a região de status vem vazia no HTML do servidor, mesmo com o aviso pedido', () => {
        expect(renderToString(<RestoredNotice show />)).toBe('<p role="status"></p>');
    });

    it('RF-061: no cliente preenche o aviso e tira restaurada=1 da URL sem rolar a página', async () => {
        render(<RestoredNotice show />);
        await waitFor(() =>
            expect(screen.getByRole('status').textContent).toBe(
                'Pessoa restaurada, com o acesso liberado de novo.',
            ),
        );
        expect(replace).toHaveBeenCalledWith('/config/usuarios', { scroll: false });
    });

    it('sem o parâmetro, a região fica vazia e a URL não é mexida', () => {
        render(<RestoredNotice show={false} />);
        expect(screen.getByRole('status').textContent).toBe('');
        expect(replace).not.toHaveBeenCalled();
    });

    it('o aviso continua na tela depois que o parâmetro some da URL', async () => {
        const { rerender } = render(<RestoredNotice show />);
        await waitFor(() =>
            expect(screen.getByRole('status').textContent).toBe(
                'Pessoa restaurada, com o acesso liberado de novo.',
            ),
        );
        rerender(<RestoredNotice show={false} />);
        expect(screen.getByRole('status').textContent).toBe(
            'Pessoa restaurada, com o acesso liberado de novo.',
        );
    });
});
