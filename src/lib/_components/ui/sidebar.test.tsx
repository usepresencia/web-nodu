/**
 * Testes da estrutura da barra lateral: gaveta do celular.
 *
 * @module sidebar.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { MotionGlobalConfig } from 'framer-motion';
import { beforeEach, describe, expect, it, vi } from 'vitest';

let pathname = '/inicio';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));
MotionGlobalConfig.skipAnimations = true;

const { SidebarBody } = await import('./sidebar');

const renderBody = () =>
    render(
        <SidebarBody mobileTitle="Comercial">
            <a href="/inicio">Início</a>
        </SidebarBody>,
    );

describe('SidebarBody', () => {
    beforeEach(() => {
        pathname = '/inicio';
    });

    it('o botão de menu abre a gaveta com aria-expanded', () => {
        renderBody();
        const button = screen.getByRole('button', { name: 'Abrir menu' });
        expect(button.getAttribute('aria-expanded')).toBe('false');
        fireEvent.click(button);
        expect(button.getAttribute('aria-expanded')).toBe('true');
        expect(screen.getByRole('dialog', { name: 'Menu' })).toBeTruthy();
    });

    it('mostra o título do painel na barra do celular', () => {
        renderBody();
        expect(screen.getByText('Comercial')).toBeTruthy();
    });

    it('a gaveta fecha ao mudar a rota', async () => {
        const { rerender } = renderBody();
        fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
        pathname = '/comercial';
        rerender(
            <SidebarBody mobileTitle="Comercial">
                <a href="/inicio">Início</a>
            </SidebarBody>,
        );
        await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    });

    it('Escape fecha a gaveta e devolve o foco ao botão Abrir menu', async () => {
        renderBody();
        const button = screen.getByRole('button', { name: 'Abrir menu' });
        fireEvent.click(button);
        fireEvent.keyDown(document, { key: 'Escape' });
        await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
        expect(document.activeElement).toBe(button);
    });

    it('o botão Fechar menu fecha a gaveta', async () => {
        renderBody();
        fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
        fireEvent.click(screen.getByRole('button', { name: 'Fechar menu' }));
        await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    });
});
