/**
 * Utilitários compartilhados de native-post.
 *
 * @module native-post
 * @author presencia.com.br
 */
import { expect } from 'vitest';
/** Retorna as aberturas de formulário do HTML. */
export const formTags = (html: string) => html.match(/<form[^>]*>/g) ?? [];
/** Confere o envio POST de cada formulário renderizado. */
export const expectNativePost = (tags: string[]) => {
    expect(tags.length).toBeGreaterThan(0);
    for (const tag of tags) {
        expect(tag).toContain('method="POST"');
        expect(tag).toContain('action="/_acao"');
        expect(tag).not.toContain('javascript:');
    }
};
