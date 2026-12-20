/**
 * Testes da página de sessão encerrada.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/actions/session', () => ({ logoutAction: vi.fn() }));

const { default: SessionEndedPage } = await import('./page');

describe('Página de sessão encerrada', () => {
    afterEach(cleanup);

    it('entra de novo por uma saída completa, sem link direto para o login', async () => {
        render(await SessionEndedPage());
        expect(screen.getByRole('heading', { name: 'Sua sessão terminou' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Entrar de novo' })).toBeTruthy();
        expect(screen.queryByRole('link')).toBeNull();
    });
});
