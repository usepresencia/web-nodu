/**
 * Testes do envio progressivo: no HTML do servidor os formulários postam a Server Action, sem JS.
 *
 * @module progressive-enhancement.test
 * @author presencia.com.br
 */
import { TEST_COMPANY_ID } from '@/lib/test/ids';
import { expectNativePost, formTags } from '@/lib/test/native-post';
import { serverAction } from '@/lib/test/server-action';

import type { VersionItem } from '@/lib/api/schemas/versions';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/actions/settings', () => ({ saveSettingAction: serverAction() }));
vi.mock('@/actions/versions', () => ({ restoreVersionAction: serverAction() }));

const { BrandForm } = await import('./brand-form');
const { ChecklistForm } = await import('./checklist-form');
const { VersionsPanel } = await import('./versions-panel');

const WS = TEST_COMPANY_ID;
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
                workspaceId={WS}
                formatValue={String}
            />,
        );
        expectNativePost(formTags(html));
        expect(html).toContain('<details');
    });
});
