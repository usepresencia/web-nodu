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
        const retry = vi.fn();
        render(<ErrorPage error={new Error('ECONNREFUSED redis:6380')} retry={retry} />);
        expect(
            screen.getByRole('heading', { name: 'Não foi possível carregar esta página' }),
        ).toBeTruthy();
        expect(screen.getByText('Não foi possível concluir esta operação.')).toBeTruthy();
        expect(screen.queryByText(/ECONNREFUSED/)).toBeNull();
        const logged = String(vi.mocked(console.error).mock.calls[0]?.[0]);
        expect(JSON.parse(logged)).toMatchObject({ level: 'error', errorName: 'Error' });
        expect(logged).not.toContain('ECONNREFUSED');
        fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
        await waitFor(() => expect(retry).toHaveBeenCalledOnce());
    });
});
