/**
 * Testes da página de endereço não encontrado.
 *
 * @module not-found.test
 * @vitest-environment jsdom
 * @author presencia.com.br
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import NotFoundPage from './not-found';

describe('Página não encontrada', () => {
    it('avisa em português e leva ao início', () => {
        render(<NotFoundPage />);
        expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Voltar ao início' }).getAttribute('href')).toBe(
            '/inicio',
        );
    });
});
