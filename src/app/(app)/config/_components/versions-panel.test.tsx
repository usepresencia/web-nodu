/**
 * Testes do painel de versões.
 *
 * @module versions-panel.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import type { VersionItem } from '@/lib/api/schemas/versions';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const restoreVersion = vi.fn();
vi.mock('@/actions/versions', () => ({ restoreVersion }));

const { VersionsPanel } = await import('./versions-panel');

const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const versions: VersionItem[] = [
    {
        version: 3,
        value: { agency: 'Aurora', contact: '' },
        restoredFrom: 1,
        createdAt: '2026-12-14T15:30:00.000Z',
        authorName: 'Ana',
    },
    {
        version: 1,
        value: { agency: 'Clínica', contact: 'c@x.com' },
        restoredFrom: null,
        createdAt: '2026-01-01T02:05:00.000Z',
        authorName: 'Bia',
    },
    {
        version: 0,
        value: { agency: 'Padrão' },
        restoredFrom: null,
        createdAt: null,
        authorName: null,
    },
];
const format = (value: unknown) => `valor ${JSON.stringify(value)}`;

const renderPanel = (canRestore = true) =>
    render(
        <VersionsPanel
            subject="config:brand"
            versions={versions}
            canRestore={canRestore}
            workspaceId={WS}
            formatValue={format}
        />,
    );
const row = (name: string) => screen.getByRole('listitem', { name });

describe('VersionsPanel', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('lista do mais novo ao mais antigo, com autor e data de São Paulo', () => {
        renderPanel();
        const items = screen.getAllByRole('listitem');
        expect(items.map(item => item.getAttribute('aria-label'))).toEqual([
            'Versão 3',
            'Versão 1',
            'Padrão',
        ]);
        expect(within(row('Versão 3')).getByText(/Ana/)).toBeTruthy();
        expect(within(row('Versão 3')).getByText(/14\/12\/2026 12:30/)).toBeTruthy();
        expect(within(row('Versão 1')).getByText(/31\/12\/2025 23:05/)).toBeTruthy();
    });

    it('mostra "Restaurada da versão N" e marca a versão atual', () => {
        renderPanel();
        expect(within(row('Versão 3')).getByText('Restaurada da versão 1')).toBeTruthy();
        expect(within(row('Versão 3')).getByText('Atual')).toBeTruthy();
        expect(within(row('Versão 1')).queryByText(/Restaurada/)).toBeNull();
    });

    it('a versão 0 aparece como Padrão, sem autor nem data', () => {
        renderPanel();
        const standard = row('Padrão');
        expect(within(standard).getAllByText('Padrão').length).toBeGreaterThan(0);
        expect(standard.textContent).not.toMatch(/\d{2}\/\d{2}\/\d{4}/);
    });

    it('a versão atual não oferece Restaurar; as demais, sim', () => {
        renderPanel();
        expect(within(row('Versão 3')).queryByText('Restaurar')).toBeNull();
        expect(within(row('Versão 1')).getByText('Restaurar')).toBeTruthy();
        expect(within(row('Padrão')).getByText('Restaurar')).toBeTruthy();
    });

    it('sem permissão de restaurar, nenhuma linha tem o botão', () => {
        renderPanel(false);
        expect(screen.queryByText('Restaurar')).toBeNull();
    });

    it('Restaurar pede confirmação mostrando o valor que volta e só então envia', async () => {
        restoreVersion.mockResolvedValue({ ok: true, message: 'Versão restaurada.' });
        renderPanel();
        const target = row('Versão 1');
        expect(within(target).getByText('Restaurar').closest('details')!.open).toBe(false);
        expect(restoreVersion).not.toHaveBeenCalled();
        expect(within(target).getAllByText(/valor \{"agency":"Clínica"/)).toHaveLength(2);
        fireEvent.click(within(target).getByRole('button', { name: 'Confirmar restauração' }));
        expect((await within(target).findByRole('status')).textContent).toBe('Versão restaurada.');
        const sent = restoreVersion.mock.calls[0]![1] as FormData;
        expect(sent.get('subject')).toBe('config:brand');
        expect(sent.get('version')).toBe('1');
        expect(sent.get('current')).toBe('3');
        expect(sent.get('workspaceId')).toBe(WS);
    });

    it('a versão 0 mostra o valor padrão formatado, também na confirmação do Restaurar', () => {
        renderPanel();
        expect(within(row('Padrão')).getAllByText('valor {"agency":"Padrão"}')).toHaveLength(2);
    });

    it('versão com valor nulo mostra Padrão no lugar do valor', () => {
        render(
            <VersionsPanel
                subject="config:brand"
                versions={[
                    { version: 2, value: null, restoredFrom: 0, createdAt: null, authorName: null },
                    { version: 0, value: 1, restoredFrom: null, createdAt: null, authorName: null },
                ]}
                canRestore={false}
                workspaceId={WS}
                formatValue={format}
            />,
        );
        expect(within(row('Versão 2')).getByText('Padrão', { selector: 'p' })).toBeTruthy();
    });

    it('conflito na restauração mostra o aviso', async () => {
        restoreVersion.mockResolvedValue({ ok: false, message: 'Alguém alterou isto.' });
        renderPanel();
        const target = row('Versão 1');
        fireEvent.click(within(target).getByRole('button', { name: 'Confirmar restauração' }));
        expect((await within(target).findByRole('alert')).textContent).toBe('Alguém alterou isto.');
    });
});
