/**
 * Testes da tela de carregamento.
 *
 * @module loading.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import Loading from './loading';

describe('Tela de carregamento', () => {
    afterEach(cleanup);

    it('anuncia o carregamento para leitores de tela', () => {
        render(<Loading />);

        expect(screen.getByRole('status', { name: 'Carregando' })).toBeTruthy();
    });

    it('mostra a logo animada sem repetir o anúncio', () => {
        const { container } = render(<Loading />);

        const logo = container.querySelector('svg');
        expect(logo?.getAttribute('aria-hidden')).toBe('true');
        expect(logo?.querySelectorAll('path')).toHaveLength(4);
    });
});
