/**
 * Testes dos formulários nativos de produtos e métodos.
 *
 * @module progressive-enhancement.test
 * @author presencia.com.br
 */
import { TEST_COMPANY_ID } from '@/lib/test/ids';
import { expectNativePost, formTags } from '@/lib/test/native-post';
import { serverAction } from '@/lib/test/server-action';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
vi.mock('@/actions/products', () => ({ createProductAction: serverAction() }));
vi.mock('@/actions/product-methods', () => ({
    createProductMethodAction: serverAction(),
    updateProductMethodAction: serverAction(),
}));
const { ProductMethodForm, CreateProductForm } = await import('./catalog-forms');
const method = { id: 'a', code: 'proprio', name: 'Próprio', active: true };
it('cadastros e edição de método usam POST nativo com empresa', () => {
    for (const component of [
        <ProductMethodForm key="new" workspaceId={TEST_COMPANY_ID} />,
        <ProductMethodForm key="edit" workspaceId={TEST_COMPANY_ID} method={method} />,
        <CreateProductForm key="product" workspaceId={TEST_COMPANY_ID} methods={[method]} />,
    ]) {
        const html = renderToString(component);
        expectNativePost(formTags(html));
        expect(html).toContain(`name="workspaceId" value="${TEST_COMPANY_ID}"`);
    }
});
