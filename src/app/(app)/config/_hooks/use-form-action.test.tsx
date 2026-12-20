/**
 * Testes de use-form-action.test.
 * @module use-form-action.test
 * @vitest-environment jsdom
 * @author presencia.com.br
 */
import type { ActionState } from '@/lib/api/form-state';
import { act, renderHook, waitFor } from '@testing-library/react';
import { startTransition } from 'react';
import { describe, expect, it } from 'vitest';
import { useFormAction } from './use-form-action';
describe('checked', () => {
    it('usa o salvo antes do envio e preserva caixas desmarcadas e valores repetidos na recusa', async () => {
        const refused: ActionState = {
            ok: false,
            message: 'Recusado',
            values: { roles: ['sales', 'owner'] },
        };
        const { result } = renderHook(() => useFormAction(async () => refused));
        expect(result.current.checked('active', true)).toBe(true);
        act(() => startTransition(() => result.current.action(new FormData())));
        await waitFor(() => expect(result.current.state).toEqual(refused));
        expect(result.current.checked('active', true)).toBe(false);
        expect(result.current.checked('roles', false, 'owner')).toBe(true);
        expect(result.current.checked('roles', true, 'operations')).toBe(false);
    });
    it('mantém o salvo quando a falha não contém valores enviados', async () => {
        const { result } = renderHook(() =>
            useFormAction(async () => ({ ok: false, message: 'Recusado' })),
        );
        act(() => startTransition(() => result.current.action(new FormData())));
        await waitFor(() => expect(result.current.state?.ok).toBe(false));
        expect(result.current.checked('active', true)).toBe(true);
    });
});
