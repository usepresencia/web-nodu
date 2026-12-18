/**
 * Testes de montagem JSON.
 *
 * @module json-request.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { jsonRequestInit } from './json-request';
describe('jsonRequestInit', () => {
    it.each([undefined, null, { name: 'Ana' }])(
        'preserva cabeçalhos e serializa corpo definido: %s',
        body => {
            const init = jsonRequestInit('POST', body, {
                Authorization: 'Bearer token',
                'x-correlation-id': 'req-1',
            });
            expect(init.cache).toBe('no-store');
            expect(init.method).toBe('POST');
            expect(init.headers).toMatchObject({
                Authorization: 'Bearer token',
                Accept: 'application/json',
                'x-correlation-id': 'req-1',
            });
            expect(init.body).toBe(body === undefined ? undefined : JSON.stringify(body));
            expect((init.headers as Record<string, string>)['Content-Type']).toBe(
                body === undefined ? undefined : 'application/json',
            );
        },
    );
});
