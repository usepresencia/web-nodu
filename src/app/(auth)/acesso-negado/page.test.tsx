/**
 * Testes da página de acesso não liberado.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/actions/session', () => ({ logoutAction: vi.fn() }));

const { default: AccessDeniedPage } = await import('./page');

describe('Página de acesso negado', () => {
    it('RF-006: avisa que o acesso ainda não foi liberado', () => {
        render(<AccessDeniedPage />);
        expect(
            screen.getByRole('heading', { name: 'Seu acesso ainda não foi liberado' }),
        ).toBeTruthy();
        expect(screen.getByText('Fale com o responsável pelo acesso.')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Sair e entrar com outra conta' })).toBeTruthy();
        expect(screen.queryByRole('link')).toBeNull();
    });
});
