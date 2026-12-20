/**
 * Testes da estrutura da barra lateral: gaveta do celular.
 *
 * @module sidebar.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { useDropdown } from '@/lib/_hooks/use-dropdown';
import { fireEvent, render, screen, within } from '@testing-library/react';
import * as motion from 'framer-motion';
import { MotionGlobalConfig } from 'framer-motion';
import { beforeEach, describe, expect, it, vi } from 'vitest';

let pathname = '/inicio';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));
const motionConfigs: unknown[] = [];
vi.mock('framer-motion', async original => {
    const actual = await original<typeof motion>();
    return {
        ...actual,
        MotionConfig: (props: Parameters<typeof actual.MotionConfig>[0]) => {
            motionConfigs.push(props.reducedMotion);
            return actual.MotionConfig(props);
        },
    };
});
MotionGlobalConfig.skipAnimations = true;

const { SidebarBody } = await import('./sidebar');

/** Menu suspenso dentro da gaveta, como o seletor de empresa. */
function Menu() {
    const { expanded, button, container, toggle, closeOnEscape } = useDropdown();
    return (
        <div ref={container} onKeyDown={closeOnEscape}>
            <button ref={button} type="button" aria-expanded={expanded} onClick={toggle}>
                Empresa
            </button>
            {expanded && <a href="/outra">Outra</a>}
        </div>
    );
}

const renderBody = () =>
    render(
        <SidebarBody mobileTitle="Comercial" mobileBrand={<span>Marca</span>}>
            <a href="/inicio">Início</a>
            <a href="/comercial">Painel</a>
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
            <SidebarBody mobileTitle="Comercial" mobileBrand={<span>Marca</span>}>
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

    it('Escape dentro de um menu aberto fecha só o menu, não a gaveta', async () => {
        render(
            <SidebarBody mobileTitle="Comercial" mobileBrand={<span>Marca</span>}>
                <Menu />
            </SidebarBody>,
        );
        fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
        const dialog = screen.getByRole('dialog');
        const toggle = within(dialog).getByRole('button', { name: 'Empresa' });
        fireEvent.click(toggle);
        const link = within(dialog).getByRole('link', { name: 'Outra' });
        link.focus();
        fireEvent.keyDown(link, { key: 'Escape' });
        expect(toggle.getAttribute('aria-expanded')).toBe('false');
        // A gaveta sai com animação: dá tempo de ela sumir se o Escape tivesse chegado a ela.
        await new Promise(resolve => setTimeout(resolve, 50));
        expect(screen.getByRole('dialog')).toBeTruthy();
        fireEvent.keyDown(toggle, { key: 'Escape' });
        await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    });

    it('o botão Fechar menu fecha a gaveta', async () => {
        renderBody();
        fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
        fireEvent.click(screen.getByRole('button', { name: 'Fechar menu' }));
        await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    });
    it('ao abrir, o foco vai para dentro da gaveta', () => {
        renderBody();
        fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
        expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Fechar menu' }));
    });

    it('Tab fica preso dentro da gaveta', () => {
        renderBody();
        fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
        const dialog = screen.getByRole('dialog');
        const close = screen.getByRole('button', { name: 'Fechar menu' });
        const last = dialog.querySelector<HTMLElement>('a[href="/comercial"]')!;
        last.focus();
        fireEvent.keyDown(document, { key: 'Tab' });
        expect(document.activeElement).toBe(close);
        fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
        expect(document.activeElement).toBe(last);
    });

    it('tocar no link da página atual também fecha a gaveta', async () => {
        renderBody();
        fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
        const dialog = screen.getByRole('dialog');
        const link = dialog.querySelector('a[href="/inicio"]')!;
        // O jsdom não implementa navegação: o destino vira âncora local para o clique não navegar.
        link.setAttribute('href', '#inicio');
        fireEvent.click(link);
        await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    });
    it('as animações respeitam a preferência de movimento reduzido', () => {
        renderBody();
        expect(motionConfigs).toContain('user');
    });
});
