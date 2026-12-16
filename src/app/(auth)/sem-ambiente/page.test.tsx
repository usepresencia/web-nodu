/**
 * Testes da página de empresa que não usa a NODU.
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/session', () => ({
    requireSession: async () => ({ workspace: { id: 'presencia', name: 'Presencia' } }),
}));
vi.mock('@/config/env.server', () => ({
    serverEnv: () => ({ AUTH_ISSUER: 'http://localhost:3340' }),
}));

const { default: NoEnvironmentPage } = await import('./page');

describe('Página de empresa sem a NODU', () => {
    it('diz qual empresa usa a NODU e volta à tela de produtos', async () => {
        render(await NoEnvironmentPage());
        expect(screen.getByRole('heading', { name: 'Esta empresa não usa a NODU' })).toBeTruthy();
        expect(screen.getByText('A NODU está disponível para a empresa Presencia.')).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Voltar aos produtos' }).getAttribute('href')).toBe(
            'http://localhost:3340/produtos',
        );
    });
});
