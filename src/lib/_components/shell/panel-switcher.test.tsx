/**
 * Testes do botão de setor.
 *
 * @module panel-switcher.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { SidebarBody } from '@/lib/_components/ui/sidebar';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MotionGlobalConfig } from 'framer-motion';
import { describe, expect, it, vi } from 'vitest';
import { PanelSwitcher } from './panel-switcher';

vi.mock('next/navigation', () => ({ usePathname: () => '/inicio' }));
MotionGlobalConfig.skipAnimations = true;

describe('PanelSwitcher', () => {
    it('botão de setor some com um painel', () => {
        const { container } = render(<PanelSwitcher panels={['traffic']} current="traffic" />);
        expect(container.innerHTML).toBe('');
    });

    it('botão de setor some sem painel', () => {
        const { container } = render(<PanelSwitcher panels={[]} current={null} />);
        expect(container.innerHTML).toBe('');
    });

    it('com dois painéis lista Ir para Operacional', () => {
        render(<PanelSwitcher panels={['sales', 'operations']} current="sales" />);
        const button = screen.getByRole('button', { name: 'Comercial' });
        expect(button.getAttribute('aria-expanded')).toBe('false');
        expect(screen.queryByRole('link', { name: 'Ir para Operacional' })).toBeNull();
        fireEvent.click(button);
        expect(button.getAttribute('aria-expanded')).toBe('true');
        const link = screen.getByRole('link', { name: 'Ir para Operacional' });
        expect(link.getAttribute('href')).toBe('/operacional');
        expect(screen.queryByRole('link', { name: 'Ir para Comercial' })).toBeNull();
    });

    it('Escape num link da lista fecha e devolve o foco ao botão', () => {
        render(<PanelSwitcher panels={['sales', 'operations']} current="sales" />);
        const button = screen.getByRole('button', { name: 'Comercial' });
        fireEvent.click(button);
        const link = screen.getByRole('link', { name: 'Ir para Operacional' });
        link.focus();
        fireEvent.keyDown(link, { key: 'Escape' });
        expect(button.getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(button);
    });

    it('clique fora fecha a lista', () => {
        render(<PanelSwitcher panels={['sales', 'operations']} current="sales" />);
        const button = screen.getByRole('button', { name: 'Comercial' });
        fireEvent.click(button);
        fireEvent.pointerDown(document.body);
        expect(button.getAttribute('aria-expanded')).toBe('false');
    });

    it('recolhida, mostra só o ícone com title', () => {
        render(
            <SidebarBody mobileBrand={<span>Marca</span>} mobileTitle="x">
                <PanelSwitcher panels={['sales', 'operations']} current="sales" />
            </SidebarBody>,
        );
        const button = screen.getAllByRole('button', { name: 'Comercial' })[0];
        expect(button.getAttribute('title')).toBe('Comercial');
        expect(button.querySelector('span')?.className).toContain('sr-only');
    });

    it('com a barra recolhida, clicar não deixa aria-expanded verdadeiro nem lista', () => {
        render(
            <SidebarBody mobileBrand={<span>Marca</span>} mobileTitle="x">
                <PanelSwitcher panels={['sales', 'operations']} current="sales" />
            </SidebarBody>,
        );
        const button = screen.getAllByRole('button', { name: 'Comercial' })[0];
        fireEvent.click(button);
        expect(button.getAttribute('aria-expanded')).toBe('false');
        expect(screen.queryByRole('link', { name: 'Ir para Operacional' })).toBeNull();
    });

    it('abrir, recolher e expandir a barra de novo mantém a lista fechada', () => {
        vi.useFakeTimers();
        try {
            render(
                <SidebarBody mobileBrand={<span>Marca</span>} mobileTitle="x">
                    <PanelSwitcher panels={['sales', 'operations']} current="sales" />
                </SidebarBody>,
            );
            const aside = screen.getByRole('complementary');
            const button = screen.getAllByRole('button', { name: 'Comercial' })[0];
            fireEvent.mouseEnter(aside);
            fireEvent.click(button);
            expect(button.getAttribute('aria-expanded')).toBe('true');
            fireEvent.mouseLeave(aside);
            act(() => void vi.advanceTimersByTime(400));
            fireEvent.mouseEnter(aside);
            expect(button.getAttribute('aria-expanded')).toBe('false');
            expect(screen.queryByRole('link', { name: 'Ir para Operacional' })).toBeNull();
        } finally {
            vi.useRealTimers();
        }
    });
});
