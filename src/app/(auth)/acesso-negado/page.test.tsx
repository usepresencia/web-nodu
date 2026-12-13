/**
 * Testes da página de acesso não liberado.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import AccessDeniedPage from './page';

describe('Página de acesso negado', () => {
    it('RF-006: avisa que o acesso ainda não foi liberado', () => {
        render(<AccessDeniedPage />);
        expect(
            screen.getByRole('heading', { name: 'Seu acesso ainda não foi liberado' }),
        ).toBeTruthy();
        expect(screen.getByText('Fale com o administrador.')).toBeTruthy();
        expect(
            screen.getByRole('link', { name: 'Entrar com outra conta' }).getAttribute('href'),
        ).toBe('/api/auth/login');
    });
});
