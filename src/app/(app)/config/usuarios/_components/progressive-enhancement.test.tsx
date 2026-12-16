/**
 * Testes do envio progressivo: no HTML do servidor os formulários postam a Server Action, sem JS.
 *
 * @module progressive-enhancement.test
 * @author presencia.com.br
 */
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

/** Server Action de mentira: tem `$$FORM_ACTION` e um `bind` que o preserva, como as referências reais. */
function serverAction(fn: (...args: unknown[]) => unknown = vi.fn()) {
    return Object.assign(fn, {
        $$FORM_ACTION: () => ({
            action: '/_acao',
            method: 'POST',
            encType: 'multipart/form-data',
            data: null,
        }),
        bind: (_this: unknown, ...bound: unknown[]) =>
            serverAction((...rest: unknown[]) => fn(...bound, ...rest)),
    });
}

vi.mock('@/actions/users', () => ({
    inviteUserAction: serverAction(),
    resendInvitationAction: serverAction(),
    cancelInvitationAction: serverAction(),
    updateUserAccessAction: serverAction(),
    archiveUserAction: vi.fn(),
}));

const { NewUserForm } = await import('./new-user-form');
const { AccessForm } = await import('./access-form');
const { PendingInvitations } = await import('./pending-invitations');

/** Empresa da sessão em que a página foi aberta. */
const WS = '0b8f9a3e-5c1d-4e2f-9a6b-7c8d9e0f1a2b';

const person = {
    id: '6f1c2d3e-4a5b-4c6d-8e7f-901a2b3c4d01',
    email: 'ana@presencia.com.br',
    name: 'Ana',
    roles: ['sales' as const],
    active: true,
    archivedAt: null,
    hiddenScreens: [],
    identityId: null,
};

const formTag = (html: string) => /<form[^>]*>/.exec(html)?.[0] ?? '';

describe('envio progressivo (HTML do servidor)', () => {
    it('convite: o formulário faz POST para a Server Action, nunca GET nem javascript:', () => {
        const tag = formTag(renderToString(<NewUserForm workspaceId={WS} />));
        expect(tag).toContain('method="POST"');
        expect(tag).toContain('action="/_acao"');
        expect(tag).not.toContain('javascript:');
    });

    it('acessos: o formulário faz POST para a Server Action, nunca GET nem javascript:', () => {
        const tag = formTag(renderToString(<AccessForm user={person} workspaceId={WS} />));
        expect(tag).toContain('method="POST"');
        expect(tag).toContain('action="/_acao"');
        expect(tag).not.toContain('javascript:');
    });

    it('convites pendentes: Reenviar e Cancelar fazem POST para a Server Action', () => {
        const html = renderToString(
            <PendingInvitations
                invitations={[
                    { id: 'c1', email: 'a@b.c', roleLabel: 'Comercial', validity: 'expirado' },
                ]}
                workspaceId={WS}
            />,
        );
        const tags = html.match(/<form[^>]*>/g) ?? [];
        expect(tags).toHaveLength(2);
        for (const tag of tags) {
            expect(tag).toContain('method="POST"');
            expect(tag).toContain('action="/_acao"');
        }
    });

    it('os formulários levam a empresa da página no campo oculto', () => {
        const html = renderToString(<NewUserForm workspaceId={WS} />);
        expect(html).toContain(`<input type="hidden" name="workspaceId" value="${WS}"/>`);
    });
});
