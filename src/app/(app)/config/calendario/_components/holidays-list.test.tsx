/**
 * Testes da lista de feriados.
 *
 * @module holidays-list.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import type { Holiday } from '@/lib/api/schemas/holidays';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/actions/holidays', () => ({
    createHolidayAction: vi.fn(),
    renameHolidayAction: vi.fn(),
    archiveHolidayAction: vi.fn(),
    unarchiveHolidayAction: vi.fn(),
}));

const { HolidaysList } = await import('./holidays-list');

const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const national: Holiday = {
    id: null,
    date: '2026-01-01',
    name: 'Confraternização Universal',
    national: true,
    archivedAt: null,
};
const own: Holiday = {
    id: '3c9d1e2f-4a5b-4c6d-8e7f-901a2b3c4d5e',
    date: '2026-03-19',
    name: 'Aniversário da cidade',
    national: false,
    archivedAt: null,
};

const row = (name: string) => screen.getByRole('listitem', { name });

describe('HolidaysList', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('feriado nacional mostra o selo e nenhuma ação', () => {
        render(<HolidaysList workspaceId={WS} holidays={[national, own]} archived={false} />);
        const item = row('Confraternização Universal');
        expect(within(item).getByText('Nacional')).toBeTruthy();
        expect(within(item).getByText('01/01')).toBeTruthy();
        expect(within(item).queryAllByRole('button')).toHaveLength(0);
        expect(within(item).queryAllByRole('textbox')).toHaveLength(0);
    });

    it('feriado da empresa mostra o nome editável e o botão de arquivar', () => {
        render(<HolidaysList workspaceId={WS} holidays={[national, own]} archived={false} />);
        const item = row('Aniversário da cidade');
        expect(within(item).getByText('19/03')).toBeTruthy();
        expect(within(item).queryByText('Nacional')).toBeNull();
        expect((within(item).getByLabelText('Nome') as HTMLInputElement).value).toBe(
            'Aniversário da cidade',
        );
        expect(
            within(item).getByRole('button', { name: 'Arquivar Aniversário da cidade' }),
        ).toBeTruthy();
    });

    it('nos arquivados só oferece desarquivar', () => {
        render(
            <HolidaysList
                workspaceId={WS}
                holidays={[{ ...own, archivedAt: '2026-05-01T00:00:00.000Z' }]}
                archived
            />,
        );
        const item = row('Aniversário da cidade');
        expect(
            within(item).getByRole('button', { name: 'Desarquivar Aniversário da cidade' }),
        ).toBeTruthy();
        expect(within(item).queryByLabelText('Nome')).toBeNull();
    });

    it('sem feriados mostra o aviso', () => {
        render(<HolidaysList workspaceId={WS} holidays={[]} archived />);
        expect(screen.getByText('Nenhum feriado arquivado neste ano.')).toBeTruthy();
    });
});
