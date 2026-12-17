/**
 * Testes da tela "Registro do sistema".
 *
 * @module page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const requireRoles = vi.fn();
const apiFetch = vi.fn();
vi.mock('@/lib/auth/require-roles', () => ({ requireRoles }));
vi.mock('@/lib/api/client', () => ({ apiFetch }));

const { default: RegistryPage } = await import('./page');

const access = (extra: Record<string, unknown> = {}) => ({
    id: 'a1',
    occurredAt: '2026-12-14T15:30:00.000Z',
    kind: 'login',
    who: 'ana@presencia.com.br',
    profile: { id: 'p1', name: 'Ana' },
    city: null,
    region: null,
    country: null,
    device: 'Computador · Chrome · Windows',
    ipPrefix: '177.10.20.x',
    ...extra,
});

const change = (id: string, extra: Record<string, unknown> = {}) => ({
    id,
    createdAt: '2026-12-14T15:30:00.000Z',
    actor: { id: 'p1', name: 'Bia' },
    origin: 'api',
    entity: 'profiles',
    entityId: 'e1',
    action: 'update',
    before: { name: 'Ana', active: true },
    after: { name: 'Ana', active: false },
    ...extra,
});

const renderPage = async (aba?: string) =>
    render(await RegistryPage({ searchParams: Promise.resolve({ aba }) }));

describe('Tela Registro do sistema', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('RF-023: proprietário vê as duas abas e a de acessos por padrão', async () => {
        requireRoles.mockResolvedValue({
            roles: ['owner'],
            workspace: { id: 'w1', name: 'Agência' },
        });
        apiFetch.mockResolvedValue([access(), access({ id: 'a2', profile: null, ipPrefix: null })]);
        await renderPage();
        expect(requireRoles).toHaveBeenCalledWith('owner', 'strategy');
        expect(apiFetch).toHaveBeenCalledWith('/audit/accesses', expect.anything());
        expect(screen.getByRole('heading', { name: 'Registro do sistema' })).toBeTruthy();
        expect(screen.getByRole('link', { name: /^Acessos/ }).getAttribute('href')).toBe(
            '/config/registro?aba=acessos',
        );
        expect(screen.getByRole('link', { name: /^Alterações/ }).getAttribute('href')).toBe(
            '/config/registro?aba=alteracoes',
        );
        expect(
            screen.getByText('Ana entrou · Computador · Chrome · Windows · 177.10.20.x'),
        ).toBeTruthy();
        expect(screen.getByText('Alguém entrou · Computador · Chrome · Windows')).toBeTruthy();
        expect(screen.getAllByText('14/12/2026 12:30')).toHaveLength(2);
    });

    it('RF-023: strategy vê só a aba de acessos, mesmo pedindo alterações', async () => {
        requireRoles.mockResolvedValue({
            roles: ['strategy'],
            workspace: { id: 'w1', name: 'Agência' },
        });
        apiFetch.mockResolvedValue([]);
        await renderPage('alteracoes');
        expect(screen.queryByRole('link', { name: /^Alterações/ })).toBeNull();
        expect(apiFetch).toHaveBeenCalledTimes(1);
        expect(apiFetch).toHaveBeenCalledWith('/audit/accesses', expect.anything());
        expect(screen.getByText('Nada registrado ainda.')).toBeTruthy();
    });

    it('RF-025: proprietário vê as alterações em português e sem as só de ruído', async () => {
        requireRoles.mockResolvedValue({
            roles: ['owner'],
            workspace: { id: 'w1', name: 'Agência' },
        });
        apiFetch.mockResolvedValue([
            change('c1'),
            change('c2', { actor: null, action: 'insert', before: null, after: { name: 'Caio' } }),
            change('c3', { before: { updatedAt: 'a' }, after: { updatedAt: 'b' } }),
        ]);
        await renderPage('alteracoes');
        expect(apiFetch).toHaveBeenCalledWith('/audit/changes', expect.anything());
        expect(screen.getByText('Bia alterou um usuário “Ana”')).toBeTruthy();
        expect(screen.getByText('ativo: true → false')).toBeTruthy();
        expect(screen.getByText('Sistema criou um usuário “Caio”')).toBeTruthy();
        expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });

    it('lista vazia mostra o aviso', async () => {
        requireRoles.mockResolvedValue({
            roles: ['owner'],
            workspace: { id: 'w1', name: 'Agência' },
        });
        apiFetch.mockResolvedValue([]);
        await renderPage('alteracoes');
        expect(screen.getByText('Nada registrado ainda.')).toBeTruthy();
    });

    it('sales não vê a tela (404)', async () => {
        requireRoles.mockRejectedValue(new Error('NEXT_NOT_FOUND'));
        await expect(RegistryPage({ searchParams: Promise.resolve({}) })).rejects.toThrow(
            'NEXT_NOT_FOUND',
        );
        expect(apiFetch).not.toHaveBeenCalled();
    });

    it('aba desconhecida cai nos acessos', async () => {
        requireRoles.mockResolvedValue({
            roles: ['owner'],
            workspace: { id: 'w1', name: 'Agência' },
        });
        apiFetch.mockResolvedValue([]);
        await renderPage('qualquer');
        expect(apiFetch).toHaveBeenCalledWith('/audit/accesses', expect.anything());
        expect(screen.getByRole('link', { name: /^Acessos/ }).getAttribute('aria-current')).toBe(
            'page',
        );
    });
});
