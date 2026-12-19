/**
 * Testes do seletor de empresa.
 *
 * @module tenant-switcher.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { TEST_COMPANY_ID } from '@/lib/test/ids';

import { SidebarBody } from '@/lib/_components/ui/sidebar';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MotionGlobalConfig } from 'framer-motion';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { TenantSwitcher } from './tenant-switcher';

vi.mock('next/navigation', () => ({ usePathname: () => '/inicio' }));
vi.mock('next/link', () => ({
    default: ({ href, onClick, children }: ComponentProps<'a'>) => (
        <a href={href} onClick={onClick} data-next-link="">
            {children}
        </a>
    ),
}));
MotionGlobalConfig.skipAnimations = true;

const A = { id: TEST_COMPANY_ID, name: 'Agência Alfa' };
const B = { id: '7d2e4c1a-9b3f-4a5d-8c6e-1f0a2b3c4d5e', name: 'Agência Beta' };

describe('TenantSwitcher', () => {
    it('com uma empresa mostra só o nome', () => {
        render(<TenantSwitcher current={A} workspaces={[A]} />);
        expect(screen.getByText('Agência Alfa')).toBeTruthy();
        expect(screen.queryByRole('button')).toBeNull();
    });

    it('com duas abre o dropdown com a outra e o link de login dela', () => {
        render(<TenantSwitcher current={A} workspaces={[A, B]} />);
        const button = screen.getByRole('button', { name: 'Agência Alfa' });
        expect(button.getAttribute('aria-expanded')).toBe('false');
        fireEvent.click(button);
        expect(button.getAttribute('aria-expanded')).toBe('true');
        const link = screen.getByRole('link', { name: 'Agência Beta' });
        expect(link.getAttribute('href')).toBe(
            `/api/auth/login?empresa=${B.id}&returnTo=%2Finicio`,
        );
        expect(screen.queryByRole('link', { name: 'Agência Alfa' })).toBeNull();
    });

    it('o link de login é um <a> simples, sem next/link, para não chamar o /authorize duas vezes', () => {
        render(<TenantSwitcher current={A} workspaces={[A, B]} />);
        fireEvent.click(screen.getByRole('button', { name: 'Agência Alfa' }));
        const link = screen.getByRole('link', { name: 'Agência Beta' });
        expect(link.hasAttribute('data-next-link')).toBe(false);
    });

    it('Escape e clique fora fecham', () => {
        render(<TenantSwitcher current={A} workspaces={[A, B]} />);
        const button = screen.getByRole('button', { name: 'Agência Alfa' });
        fireEvent.click(button);
        const link = screen.getByRole('link', { name: 'Agência Beta' });
        link.focus();
        fireEvent.keyDown(link, { key: 'Escape' });
        expect(button.getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(button);
        fireEvent.click(button);
        fireEvent.pointerDown(document.body);
        expect(button.getAttribute('aria-expanded')).toBe('false');
    });

    it('depois de escolher, desativa o botão e ignora novos cliques', () => {
        render(<TenantSwitcher current={A} workspaces={[A, B]} />);
        fireEvent.click(screen.getByRole('button', { name: 'Agência Alfa' }));
        const link = screen.getByRole('link', { name: 'Agência Beta' });
        // O jsdom não implementa navegação: o destino vira âncora local para o clique não navegar.
        link.setAttribute('href', '#beta');
        expect(fireEvent.click(link)).toBe(true);
        expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(true);
        expect(fireEvent.click(screen.getByRole('link', { name: 'Agência Beta' }))).toBe(false);
    });

    it('com a barra recolhida, clicar não deixa aria-expanded verdadeiro nem lista', () => {
        render(
            <SidebarBody mobileBrand={<span>Marca</span>} mobileTitle="x">
                <TenantSwitcher current={A} workspaces={[A, B]} />
            </SidebarBody>,
        );
        const button = screen.getAllByRole('button', { name: 'Agência Alfa' })[0];
        fireEvent.click(button);
        expect(button.getAttribute('aria-expanded')).toBe('false');
        expect(screen.queryByRole('link', { name: 'Agência Beta' })).toBeNull();
    });

    it('abrir, recolher e expandir a barra de novo mantém a lista fechada', () => {
        vi.useFakeTimers();
        try {
            render(
                <SidebarBody mobileBrand={<span>Marca</span>} mobileTitle="x">
                    <TenantSwitcher current={A} workspaces={[A, B]} />
                </SidebarBody>,
            );
            const aside = screen.getByRole('complementary');
            const button = screen.getAllByRole('button', { name: 'Agência Alfa' })[0];
            fireEvent.mouseEnter(aside);
            fireEvent.click(button);
            expect(button.getAttribute('aria-expanded')).toBe('true');
            fireEvent.mouseLeave(aside);
            act(() => void vi.advanceTimersByTime(400));
            fireEvent.mouseEnter(aside);
            expect(button.getAttribute('aria-expanded')).toBe('false');
            expect(screen.queryByRole('link', { name: 'Agência Beta' })).toBeNull();
        } finally {
            vi.useRealTimers();
        }
    });
});
