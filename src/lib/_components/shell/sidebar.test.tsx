/**
 * Testes da barra lateral da NODU.
 *
 * @module sidebar.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { TEST_COMPANY_ID } from '@/lib/test/ids';
import { makeMe } from '@/lib/test/make-me';

import type { Me, Role } from '@/lib/api/schemas/me';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MotionGlobalConfig } from 'framer-motion';
import { beforeEach, describe, expect, it, vi } from 'vitest';

let pathname = '/inicio';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));
vi.mock('@/actions/session', () => ({ logoutAction: vi.fn() }));
MotionGlobalConfig.skipAnimations = true;

const { Sidebar } = await import('./sidebar');

const section = (name: string) => {
    const heading = screen.getByRole('heading', { level: 2, name });
    expect(heading.className).toContain('uppercase');
    return heading;
};

const COMPANY = TEST_COMPANY_ID;

const me = (roles: Role[], panels: Partial<Me['panels']> = {}): Me => ({
    ...makeMe(roles),
    name: 'Ana Souza',
    panels: { sales: null, operations: null, traffic: null, ...panels },
    financial: false,
    hiddenScreens: [],
    workspace: { id: COMPANY, name: 'Agência Exemplo' },
    workspaces: [{ id: COMPANY, name: 'Agência Exemplo' }],
    brand: { agency: 'Agência Exemplo', contact: '' },
});

const clearCookies = () => {
    for (const cookie of document.cookie.split(';')) {
        const name = cookie.split('=')[0].trim();
        if (name) document.cookie = `${name}=; path=/; max-age=0`;
    }
};

describe('Sidebar', () => {
    beforeEach(() => {
        pathname = '/inicio';
        clearCookies();
    });

    it('RF-014: em /comercial a seção Comercial mostra o Painel com aria-current="page"', () => {
        pathname = '/comercial';
        render(<Sidebar me={me(['sales'], { sales: 'full' })} rememberedPanel={undefined} />);
        expect(section('Comercial')).toBeTruthy();
        const link = screen.getByRole('link', { name: 'Painel' });
        expect(link.getAttribute('href')).toBe('/comercial');
        expect(link.getAttribute('aria-current')).toBe('page');
        expect(
            screen.getByRole('link', { name: 'Início' }).getAttribute('aria-current'),
        ).toBeNull();
    });

    it('RF-014: Comercial não vê Configurações', () => {
        render(<Sidebar me={me(['sales'], { sales: 'full' })} rememberedPanel={undefined} />);
        expect(screen.queryByRole('link', { name: 'Configurações' })).toBeNull();
    });

    it('RF-014: Proprietário e Estratégico veem Configurações, acesa em qualquer tela de /config', () => {
        pathname = '/config/usuarios/arquivadas';
        render(<Sidebar me={me(['owner'], { sales: 'full' })} rememberedPanel={undefined} />);
        const link = screen.getByRole('link', { name: 'Configurações' });
        expect(link.getAttribute('href')).toBe('/config');
        expect(link.getAttribute('aria-current')).toBe('page');
        cleanup();
        render(<Sidebar me={me(['strategy'], { sales: 'full' })} rememberedPanel={undefined} />);
        expect(screen.getByRole('link', { name: 'Configurações' })).toBeTruthy();
    });

    it('em /comercial/x grava nodu-panel=sales', () => {
        pathname = '/comercial/x';
        render(
            <Sidebar
                me={me(['owner'], { sales: 'full', operations: 'full' })}
                rememberedPanel="operations"
            />,
        );
        expect(document.cookie).toContain('nodu-panel=sales');
        expect(section('Comercial')).toBeTruthy();
    });

    it('em /inicio não grava o cookie e usa o painel lembrado', () => {
        render(
            <Sidebar
                me={me(['owner'], { sales: 'full', operations: 'full' })}
                rememberedPanel="operations"
            />,
        );
        expect(document.cookie).not.toContain('nodu-panel');
        expect(section('Operacional')).toBeTruthy();
    });

    it('lembra o painel trocado no cliente ao voltar para o Início', () => {
        const person = me(['owner'], { sales: 'full', operations: 'full' });
        pathname = '/operacional';
        const { rerender } = render(<Sidebar me={person} rememberedPanel="sales" />);
        pathname = '/inicio';
        rerender(<Sidebar me={person} rememberedPanel="sales" />);
        expect(section('Operacional')).toBeTruthy();
    });

    it('sem painel liberado mostra o nome do workspace e nenhuma seção de painel', () => {
        render(<Sidebar me={me(['sales'])} rememberedPanel="sales" />);
        expect(screen.getAllByText('Agência Exemplo').length).toBeGreaterThan(0);
        expect(screen.queryByRole('heading', { name: 'Comercial' })).toBeNull();
        expect(screen.queryByRole('link', { name: 'Painel' })).toBeNull();
        expect(document.cookie).not.toContain('nodu-panel');
    });

    it('recolhida, o nome da empresa fica invisível e o seletor não abre', () => {
        const person = {
            ...me(['sales'], { sales: 'full' }),
            workspaces: [
                { id: COMPANY, name: 'Agência Exemplo' },
                { id: '7d2e4c1a-9b3f-4a5d-8c6e-1f0a2b3c4d5e', name: 'Agência Beta' },
            ],
        };
        render(<Sidebar me={person} rememberedPanel={undefined} />);
        const toggle = screen.getAllByRole('button', { name: 'Agência Exemplo' })[0];
        expect(toggle.closest('.invisible')).toBeTruthy();
        fireEvent.click(toggle);
        expect(toggle.getAttribute('aria-expanded')).toBe('false');
        expect(screen.queryByRole('link', { name: 'Agência Beta' })).toBeNull();
        fireEvent.mouseEnter(screen.getByRole('complementary'));
        expect(toggle.closest('.invisible')).toBeNull();
    });

    it('recolhida, o item ativo vira um quadrado que cabe na barra', () => {
        pathname = '/inicio';
        render(<Sidebar me={me(['sales'], { sales: 'full' })} rememberedPanel={undefined} />);
        const link = screen.getByRole('link', { name: 'Início' });
        expect(link.className).toContain('w-10');
        expect(link.getAttribute('title')).toBe('Início');
    });

    it('no tablet, tocar na barra recolhida abre a barra e mostra o Sair', () => {
        render(<Sidebar me={me(['sales'], { sales: 'full' })} rememberedPanel={undefined} />);
        expect(screen.queryByRole('button', { name: 'Sair' })).toBeNull();
        fireEvent.pointerDown(screen.getByRole('complementary'), { pointerType: 'touch' });
        expect(screen.getByRole('button', { name: 'Sair' })).toBeTruthy();
        fireEvent.pointerDown(document.body, { pointerType: 'touch' });
        expect(screen.queryByRole('button', { name: 'Sair' })).toBeNull();
    });

    it('cabeçalho não tem mais o seletor de painel', () => {
        render(
            <Sidebar
                me={me(['owner'], { sales: 'full', operations: 'full' })}
                rememberedPanel="sales"
            />,
        );
        const header = screen.getByText('NODU').parentElement as HTMLElement;
        expect(within(header).queryByRole('button', { name: 'Comercial' })).toBeNull();
        expect(within(header).getByText('Agência Exemplo')).toBeTruthy();
        expect(screen.getAllByRole('button', { name: 'Comercial' }).length).toBeGreaterThan(0);
    });

    it('nenhum link aponta para /meu-perfil', () => {
        const { container } = render(
            <Sidebar me={me(['owner'], { sales: 'full' })} rememberedPanel={undefined} />,
        );
        expect(container.querySelector('a[href="/meu-perfil"]')).toBeNull();
        const nav = screen.getByRole('navigation', { name: 'Principal' });
        expect(within(nav).getAllByRole('link').length).toBe(3);
    });
});
