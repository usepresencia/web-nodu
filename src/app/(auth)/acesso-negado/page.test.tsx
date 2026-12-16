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
vi.mock('server-only', () => ({}));
vi.mock('@/config/env.server', () => ({
    serverEnv: () => ({ AUTH_ISSUER: 'http://localhost:3340/' }),
}));
vi.mock('next/server', async original => ({
    ...(await original<typeof import('next/server')>()),
    connection: vi.fn(async () => undefined),
}));

const { default: AccessDeniedPage } = await import('./page');

describe('Página de acesso negado', () => {
    it('RF-006: avisa que o acesso ainda não foi liberado', async () => {
        render(await AccessDeniedPage());
        expect(
            screen.getByRole('heading', { name: 'Seu acesso ainda não foi liberado' }),
        ).toBeTruthy();
        expect(screen.getByText('Fale com o responsável pelo acesso.')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Sair e entrar com outra conta' })).toBeTruthy();
    });

    it('oferece escolher outra empresa na tela de produtos do login central', async () => {
        render(await AccessDeniedPage());
        const link = screen.getByRole('link', { name: 'Escolher outra empresa' });
        expect(link.getAttribute('href')).toBe('http://localhost:3340/produtos');
    });
});
