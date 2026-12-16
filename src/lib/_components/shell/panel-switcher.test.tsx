/**
 * Testes do seletor de painel.
 *
 * @module panel-switcher.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PanelSwitcher } from './panel-switcher';

describe('PanelSwitcher', () => {
    it('com dois painéis abre com aria-expanded e lista "Ir para Operacional"', () => {
        render(
            <PanelSwitcher panels={['sales', 'operations']} current="sales" workspaceName="X" />,
        );
        const button = screen.getByRole('button', { name: 'Comercial' });
        expect(button.getAttribute('aria-expanded')).toBe('false');
        expect(screen.queryByRole('link', { name: 'Ir para Operacional' })).toBeNull();
        fireEvent.click(button);
        expect(button.getAttribute('aria-expanded')).toBe('true');
        const link = screen.getByRole('link', { name: 'Ir para Operacional' });
        expect(link.getAttribute('href')).toBe('/operacional');
        expect(screen.queryByRole('link', { name: 'Ir para Comercial' })).toBeNull();
    });

    it('Escape fecha a lista', () => {
        render(
            <PanelSwitcher panels={['sales', 'operations']} current="sales" workspaceName="X" />,
        );
        const button = screen.getByRole('button', { name: 'Comercial' });
        fireEvent.click(button);
        fireEvent.keyDown(button, { key: 'Escape' });
        expect(button.getAttribute('aria-expanded')).toBe('false');
    });

    it('com um painel mostra o nome sem botão', () => {
        render(<PanelSwitcher panels={['traffic']} current="traffic" workspaceName="X" />);
        expect(screen.getByText('Tráfego pago')).toBeTruthy();
        expect(screen.queryByRole('button')).toBeNull();
    });

    it('sem painel mostra o nome do workspace', () => {
        render(<PanelSwitcher panels={[]} current={null} workspaceName="Agência Exemplo" />);
        expect(screen.getByText('Agência Exemplo')).toBeTruthy();
        expect(screen.queryByRole('button')).toBeNull();
    });
    it('Escape num link da lista fecha e devolve o foco ao botão', () => {
        render(
            <PanelSwitcher panels={['sales', 'operations']} current="sales" workspaceName="X" />,
        );
        const button = screen.getByRole('button', { name: 'Comercial' });
        fireEvent.click(button);
        const link = screen.getByRole('link', { name: 'Ir para Operacional' });
        link.focus();
        fireEvent.keyDown(link, { key: 'Escape' });
        expect(button.getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(button);
    });
});
