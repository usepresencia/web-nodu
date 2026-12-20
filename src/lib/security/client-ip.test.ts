/**
 * Testes do IP do cliente.
 *
 * @module client-ip.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { clientIp } from './client-ip';

describe('clientIp', () => {
    it('usa o último valor de x-forwarded-for (o que o proxy da borda acrescentou)', () => {
        expect(clientIp(new Headers({ 'x-forwarded-for': '1.1.1.1, 2.2.2.2' }))).toBe('2.2.2.2');
    });

    it('com um valor só devolve esse valor', () => {
        expect(clientIp(new Headers({ 'x-forwarded-for': ' 3.3.3.3 ' }))).toBe('3.3.3.3');
    });

    it('sem o cabeçalho devolve unknown', () => {
        expect(clientIp(new Headers())).toBe('unknown');
    });
});
