/**
 * Testes do invólucro da tela de configurações.
 *
 * @module config-page.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import type { Me, Role } from '@/lib/api/schemas/me';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ConfigPage } from './config-page';

const COMPANY = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';

const me = (roles: Role[]): Me => ({
    id: '6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d5e',
    email: 'ana@presencia.com.br',
    name: 'Ana',
    roles,
    panels: { sales: null, operations: null, traffic: null },
    financial: false,
    hiddenScreens: [],
    workspace: { id: COMPANY, name: 'Presencia' },
    workspaces: [{ id: COMPANY, name: 'Presencia' }],
    brand: { agency: 'Presencia', contact: '' },
});

describe('ConfigPage', () => {
    afterEach(cleanup);

    it('o card de resumo mostra a empresa e o papel', () => {
        render(
            <ConfigPage me={me(['owner'])} tab="usuarios" section="pessoas">
                <p>conteúdo</p>
            </ConfigPage>,
        );
        const summary = within(screen.getByRole('complementary', { name: 'Resumo' }));
        expect(summary.getByText('Presencia')).toBeTruthy();
        expect(summary.getByText('Proprietário')).toBeTruthy();
        expect(screen.getByText('conteúdo')).toBeTruthy();
    });

    it('lista os cards das subpartes com ?secao= e marca a ativa', () => {
        render(
            <ConfigPage me={me(['owner'])} tab="produtos" section="prova">
                <p>x</p>
            </ConfigPage>,
        );
        const nav = within(screen.getByRole('navigation', { name: 'Subpartes' }));
        const links = nav.getAllByRole('link');
        expect(links.map(link => link.getAttribute('href'))).toEqual([
            '/config/produtos?secao=pulso',
            '/config/produtos?secao=prova',
            '/config/produtos?secao=avulsos',
            '/config/produtos?secao=versoes',
        ]);
        expect(
            links
                .filter(link => link.getAttribute('aria-current') === 'page')
                .map(l => l.textContent),
        ).toHaveLength(1);
        expect(nav.getByRole('link', { name: /^PROVA/ }).getAttribute('aria-current')).toBe('page');
    });

    it('?secao= desconhecida marca a primeira subparte', () => {
        render(
            <ConfigPage me={me(['owner'])} tab="calendario" section="nada">
                <p>x</p>
            </ConfigPage>,
        );
        expect(screen.getByRole('link', { name: /^Feriados/ }).getAttribute('aria-current')).toBe(
            'page',
        );
        expect(
            screen.getByRole('link', { name: /^Expediente/ }).getAttribute('aria-current'),
        ).toBeNull();
    });

    it('o Proprietário vê a barra com as seis abas', () => {
        render(
            <ConfigPage me={me(['owner'])} tab="usuarios" section="pessoas">
                <p>x</p>
            </ConfigPage>,
        );
        expect(
            within(screen.getByRole('navigation', { name: 'Abas de configurações' })).getAllByRole(
                'link',
            ),
        ).toHaveLength(6);
    });

    it('o Estratégico não vê a barra de abas nem a subparte Alterações', () => {
        render(
            <ConfigPage me={me(['strategy'])} tab="registro" section="acessos">
                <p>x</p>
            </ConfigPage>,
        );
        expect(screen.queryByRole('navigation', { name: 'Abas de configurações' })).toBeNull();
        expect(screen.getByText('Estratégico')).toBeTruthy();
        expect(screen.getByRole('link', { name: /^Acessos/ })).toBeTruthy();
        expect(screen.queryByRole('link', { name: /^Alterações/ })).toBeNull();
    });
});
