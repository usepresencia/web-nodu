/**
 * Testes da rota de saúde.
 *
 * @module route.test
 * @author presencia.com.br
 */
import { describe, expect, it } from 'vitest';
import { GET } from './route';

describe('GET /api/health', () => {
    it('responde ok', async () => {
        const response = GET();
        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({ status: 'ok' });
    });
});
