/**
 * Testes da página de erro da aplicação.
 *
 * @module error.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ErrorPage from './error';

describe('Página de erro', () => {
    it('mostra a mensagem em português, sem detalhe técnico, e oferece tentar de novo', () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        render(<ErrorPage error={new Error('ECONNREFUSED redis:6380')} reset={() => undefined} />);
        expect(
            screen.getByRole('heading', { name: 'Não foi possível carregar esta página' }),
        ).toBeTruthy();
        expect(screen.getByText('Não foi possível concluir esta operação.')).toBeTruthy();
        expect(screen.queryByText(/ECONNREFUSED/)).toBeNull();
        expect(screen.getByRole('link', { name: 'Tentar de novo' }).getAttribute('href')).toBe(
            '/inicio',
        );
    });
});
