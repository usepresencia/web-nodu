/**
 * Testes do formulário do checklist de publicação.
 *
 * @module checklist-form.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const saveSettingAction = vi.fn();
vi.mock('@/actions/settings', () => ({ saveSettingAction }));

const { ChecklistForm } = await import('./checklist-form');

const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';
const items = [
    { id: 'dominio', name: 'Domínio apontado' },
    { id: 'ssl', name: 'SSL ativo' },
];
const CONFLICT = 'Alguém alterou isto enquanto você editava. Recarregue para ver a versão atual.';

const renderForm = () => render(<ChecklistForm workspaceId={WS} items={items} version={2} />);

describe('ChecklistForm', () => {
    afterEach(() => {
        cleanup();
        vi.clearAllMocks();
    });

    it('mostra os itens no formato código | nome e explica o formato', () => {
        renderForm();
        expect((screen.getByLabelText('Itens do checklist') as HTMLTextAreaElement).value).toBe(
            'dominio | Domínio apontado\nssl | SSL ativo',
        );
        expect(screen.getByText(/código \| nome/)).toBeTruthy();
    });

    it('salva o texto com a versão lida e mostra o sucesso', async () => {
        saveSettingAction.mockResolvedValue({ ok: true, message: 'Alterações salvas.' });
        renderForm();
        fireEvent.change(screen.getByLabelText('Itens do checklist'), {
            target: { value: 'dominio | Domínio apontado\nPixel' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        expect((await screen.findByRole('status')).textContent).toBe('Alterações salvas.');
        const sent = saveSettingAction.mock.calls[0]![1] as FormData;
        expect(sent.get('key')).toBe('publication_checklist');
        expect(sent.get('version')).toBe('2');
        expect(sent.get('workspaceId')).toBe(WS);
        expect(sent.get('text')).toBe('dominio | Domínio apontado\nPixel');
    });

    it('o erro do parser fica junto do campo e o texto digitado é mantido', async () => {
        saveSettingAction.mockResolvedValue({
            ok: false,
            message: 'Item repetido: "dominio".',
            fieldErrors: { text: ['Item repetido: "dominio".'] },
            values: { text: ['Domínio\ndominio'] },
        });
        renderForm();
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        await waitFor(() => expect(document.getElementById('text-error')).not.toBeNull());
        const field = screen.getByLabelText('Itens do checklist') as HTMLTextAreaElement;
        expect(document.getElementById('text-error')!.textContent).toBe(
            'Item repetido: "dominio".',
        );
        expect(field.getAttribute('aria-describedby')).toContain('text-error');
        expect(field.value).toBe('Domínio\ndominio');
    });

    it('conflito mostra o aviso', async () => {
        saveSettingAction.mockResolvedValue({ ok: false, message: CONFLICT });
        renderForm();
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        expect((await screen.findByRole('alert')).textContent).toBe(CONFLICT);
    });
});
