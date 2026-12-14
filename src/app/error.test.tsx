/**
 * Testes da página de erro da aplicação.
 *
 * @module error.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ErrorPage from './error';

describe('Página de erro', () => {
    it('mostra a mensagem em português, sem detalhe técnico, e tenta de novo', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        const reset = vi.fn();
        render(<ErrorPage error={new Error('ECONNREFUSED redis:6380')} reset={reset} />);
        expect(
            screen.getByRole('heading', { name: 'Não foi possível carregar esta página' }),
        ).toBeTruthy();
        expect(screen.getByText('Não foi possível concluir esta operação.')).toBeTruthy();
        expect(screen.queryByText(/ECONNREFUSED/)).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
        await waitFor(() => expect(reset).toHaveBeenCalledOnce());
    });
});
