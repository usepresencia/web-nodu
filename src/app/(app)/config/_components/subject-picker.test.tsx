/**
 * Testes dos links de assuntos versionados.
 * @module subject-picker.test
 * @author presencia.com.br
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { SubjectPicker } from './subject-picker';
it('codifica o item, preserva filtros e sinaliza seleção', () => {
    const html = renderToStaticMarkup(
        <SubjectPicker
            label="Assuntos"
            basePath="/config/produtos?ano=2026&secao=outro"
            options={[{ subject: 'product:codigo&outro', label: 'Produto' }]}
            selected="product:codigo&outro"
        />,
    );
    expect(html).toContain('ano=2026&amp;secao=versoes&amp;item=product%3Acodigo%26outro');
    expect(html).toContain('aria-current="page"');
});
