/**
 * Testes do envio progressivo: no HTML do servidor os formulários postam a Server Action, sem JS.
 *
 * @module progressive-enhancement.test
 * @author presencia.com.br
 */
import type { VersionItem } from '@/lib/api/schemas/versions';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

/** Server Action de mentira: tem `$$FORM_ACTION` e um `bind` que o preserva, como as referências reais. */
function serverAction(fn: (...args: unknown[]) => unknown = vi.fn()) {
    return Object.assign(fn, {
        $$FORM_ACTION: () => ({
            action: '/_acao',
            method: 'POST',
            encType: 'multipart/form-data',
            data: null,
        }),
        bind: (_this: unknown, ...bound: unknown[]) =>
            serverAction((...rest: unknown[]) => fn(...bound, ...rest)),
    });
}

vi.mock('@/actions/settings', () => ({ saveSetting: serverAction() }));
vi.mock('@/actions/versions', () => ({ restoreVersion: serverAction() }));

const { BrandForm } = await import('./brand-form');
const { ChecklistForm } = await import('./checklist-form');
const { VersionsPanel } = await import('./versions-panel');

const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const formTags = (html: string) => html.match(/<form[^>]*>/g) ?? [];
const expectNativePost = (tags: string[]) => {
    expect(tags.length).toBeGreaterThan(0);
    for (const tag of tags) {
        expect(tag).toContain('method="POST"');
        expect(tag).toContain('action="/_acao"');
        expect(tag).not.toContain('javascript:');
    }
};

describe('envio progressivo (HTML do servidor)', () => {
    it('marca: o formulário faz POST para a Server Action e leva a empresa', () => {
        const html = renderToString(
            <BrandForm
                workspaceId={WS}
                brand={{ agency: 'A', contact: '' }}
                version={1}
                isDefault={false}
            />,
        );
        expectNativePost(formTags(html));
        expect(html).toContain(`<input type="hidden" name="workspaceId" value="${WS}"/>`);
    });

    it('checklist: o formulário faz POST para a Server Action e leva a empresa', () => {
        const html = renderToString(
            <ChecklistForm workspaceId={WS} items={[{ id: 'ssl', name: 'SSL' }]} version={1} />,
        );
        expectNativePost(formTags(html));
        expect(html).toContain(`<input type="hidden" name="workspaceId" value="${WS}"/>`);
    });

    it('versões: cada Restaurar é um formulário que faz POST, aberto por <details> sem JS', () => {
        const versions: VersionItem[] = [
            {
                version: 1,
                value: 1,
                restoredFrom: null,
                createdAt: '2026-12-14T15:30:00.000Z',
                authorName: 'Ana',
            },
            { version: 0, value: null, restoredFrom: null, createdAt: null, authorName: null },
        ];
        const html = renderToString(
            <VersionsPanel
                subject="config:brand"
                versions={versions}
                canRestore
                workspaceId={WS}
                formatValue={String}
            />,
        );
        expectNativePost(formTags(html));
        expect(html).toContain('<details');
    });
});
