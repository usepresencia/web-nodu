/**
 * Testes da barra de abas de configurações.
 *
 * @module config-tabs.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { makeMe } from '@/lib/test/make-me';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { visibleTabs } from '../_utils/config-tabs';
import { ConfigTabs } from './config-tabs';

describe('ConfigTabs', () => {
    afterEach(cleanup);

    it('mostra as abas do Proprietário com links e marca a ativa', () => {
        render(<ConfigTabs tabs={visibleTabs(makeMe(['owner']))} active="empresa" />);
        const links = screen.getAllByRole('link');
        expect(links.map(link => link.textContent)).toEqual([
            'Usuários',
            'Produtos',
            'Empresa',
            'Checklist',
            'Calendário',
            'Registro',
        ]);
        expect(links.map(link => link.getAttribute('href'))).toEqual([
            '/config/usuarios',
            '/config/produtos',
            '/config/empresa',
            '/config/checklist',
            '/config/calendario',
            '/config/registro',
        ]);
        expect(
            links
                .filter(link => link.getAttribute('aria-current') === 'page')
                .map(l => l.textContent),
        ).toEqual(['Empresa']);
    });
});
