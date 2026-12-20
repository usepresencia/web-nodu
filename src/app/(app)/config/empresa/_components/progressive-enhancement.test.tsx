/**
 * Testes do envio progressivo: no HTML do servidor os formulários postam a Server Action, sem JS.
 *
 * @module progressive-enhancement.test
 * @author presencia.com.br
 */
import { TEST_COMPANY_ID } from '@/lib/test/ids';
import { expectNativePost, formTags } from '@/lib/test/native-post';
import { serverAction } from '@/lib/test/server-action';

import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/actions/settings', () => ({
    saveBrandAction: serverAction(),
    saveChecklistAction: serverAction(),
    saveBusinessHoursAction: serverAction(),
}));
vi.mock('@/actions/versions', () => ({ restoreVersionAction: serverAction() }));

const { BrandForm } = await import('../../empresa/_components/brand-form');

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
});
