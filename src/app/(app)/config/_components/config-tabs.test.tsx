/**
 * Testes da barra de abas de configurações.
 *
 * @module config-tabs.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import type { Me, Role } from '@/lib/api/schemas/me';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { visibleTabs } from '../_utils/config-tabs';
import { ConfigTabs } from './config-tabs';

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

describe('ConfigTabs', () => {
    afterEach(cleanup);

    it('mostra as abas do Proprietário com links e marca a ativa', () => {
        render(<ConfigTabs tabs={visibleTabs(me(['owner']))} active="empresa" />);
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
