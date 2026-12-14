/**
 * Testes da página de sessão encerrada.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import SessionEndedPage from './page';

const renderWith = async (returnTo?: string) =>
    render(await SessionEndedPage({ searchParams: Promise.resolve({ returnTo }) }));

describe('Página de sessão encerrada', () => {
    afterEach(cleanup);

    it('leva ao login com o caminho de volta', async () => {
        await renderWith('/operacional');
        expect(screen.getByRole('heading', { name: 'Sua sessão terminou' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Entrar de novo' }).getAttribute('href')).toBe(
            '/api/auth/login?returnTo=%2Foperacional',
        );
    });

    it('descarta caminho de volta externo', async () => {
        await renderWith('//exemplo.com');
        expect(screen.getByRole('link', { name: 'Entrar de novo' }).getAttribute('href')).toBe(
            '/api/auth/login',
        );
    });
});
