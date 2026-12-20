/**
 * Testes do contrato do cookie de painel.
 *
 * @module panel-cookie.test
 * @author presencia.com.br
 */
import { expect, it } from 'vitest';
import { panelCookie } from './panel-cookie';
it('mantém nome, duração, caminho e SameSite do cookie', () => {
    expect(panelCookie('sales')).toBe('nodu-panel=sales; path=/; max-age=31536000; samesite=lax');
});
