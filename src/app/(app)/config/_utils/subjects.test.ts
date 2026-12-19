/**
 * Testes da seleção segura de assuntos versionados.
 * @module subjects.test
 * @author presencia.com.br
 */
import { expect, it } from 'vitest';
import { selectedSubject } from './subjects';
it('lista vazia não seleciona assunto', () =>
    expect(selectedSubject([], 'invalido')).toBeUndefined());
it('item inválido retorna o primeiro assunto', () => {
    const options = [{ subject: 'product:proprio', label: 'Próprio' }];
    expect(selectedSubject(options, 'outro')).toBe(options[0]);
    expect(selectedSubject(options, 'product:proprio')).toBe(options[0]);
});
