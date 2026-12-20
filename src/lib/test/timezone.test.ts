/**
 * Garante que os testes rodam em UTC, e não no fuso da máquina de quem os executa.
 *
 * @module timezone.test
 * @author presencia.com.br
 */
import { expect, it } from 'vitest';

it('os testes rodam em UTC', () => {
    expect(new Date(2026, 11, 17, 12).getTimezoneOffset()).toBe(0);
    expect(new Date(2026, 11, 17, 12).toISOString()).toBe('2026-12-17T12:00:00.000Z');
});
