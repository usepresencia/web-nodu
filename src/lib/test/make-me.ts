/**
 * Fábrica do perfil `Me` para os testes.
 *
 * @module make-me
 * @author presencia.com.br
 */
import type { Me, Role } from '@/lib/api/schemas/me';

const COMPANY = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';

/** Perfil da empresa Presencia com os papéis dados e nenhum painel liberado. */
export function makeMe(roles: Role[]): Me {
    return {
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
    };
}
