/**
 * Testes da seleção do último envio e do resultado inicial do servidor.
 * @module use-latest-result.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import type { ActionState } from '@/lib/api/form-state';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { useLatestResult } from './use-latest-result';
afterEach(cleanup);
it('mostra resultado inicial e limpa o resultado antigo ao iniciar outro envio', () => {
    const refusal: ActionState = { ok: false, message: 'Recusa do servidor.' };
    const success: ActionState = { ok: true, message: 'Concluído.' };
    const { result, rerender } = renderHook(
        ({ save, archive }: { save: ActionState | null; archive: ActionState | null }) =>
            useLatestResult({ save, archive }),
        {
            initialProps: {
                save: refusal as ActionState | null,
                archive: null as ActionState | null,
            },
        },
    );
    expect(result.current.result).toBe(refusal);
    act(() => result.current.track('archive'));
    expect(result.current.result).toBeNull();
    rerender({ save: refusal, archive: success });
    expect(result.current.result).toBe(success);
    rerender({ save: { ok: false, message: 'Resposta antiga.' }, archive: success });
    expect(result.current.result).toBe(success);
});
