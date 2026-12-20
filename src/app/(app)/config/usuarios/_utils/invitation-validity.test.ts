/**
 * Testes dos limites de validade dos convites.
 * @module invitation-validity.test
 * @author presencia.com.br
 */
import type { Invitation } from '@/lib/api/schemas/access';
import { describe, expect, it } from 'vitest';
import { invitationValidity } from './invitation-validity';
const now = Date.parse('2026-12-19T12:00:00Z');
const invitation: Invitation = {
    id: 'i',
    name: 'Ana',
    email: 'a@b.c',
    role: 'sales',
    status: 'pending',
    expired: false,
    lastSentAt: new Date(now).toISOString(),
    expiresAt: new Date(now).toISOString(),
};
describe('invitationValidity', () => {
    it.each([
        [0, 'expirado'],
        [-1, 'expirado'],
        [1, 'expira em 1 dia'],
        [86400000, 'expira em 1 dia'],
        [86400001, 'expira em 2 dias'],
    ])('limite %i ms', (delta, expected) => {
        expect(
            invitationValidity(
                { ...invitation, expiresAt: new Date(now + Number(delta)).toISOString() },
                now,
            ),
        ).toBe(expected);
    });
    it('respeita a marca de expirado mesmo antes do vencimento', () => {
        expect(
            invitationValidity(
                { ...invitation, expired: true, expiresAt: new Date(now + 86400000).toISOString() },
                now,
            ),
        ).toBe('expirado');
    });
});
