/**
 * Testes do envio progressivo: no HTML do servidor os formulários postam a Server Action, sem JS.
 *
 * @module progressive-enhancement.test
 * @author presencia.com.br
 */
import { expectNativePost, formTags } from '@/lib/test/native-post';

import { TEST_COMPANY_ID } from '@/lib/test/ids';
import { serverAction } from '@/lib/test/server-action';

import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/actions/invitations', () => ({
    inviteUserAction: serverAction(),
    resendInvitationAction: serverAction(),
    cancelInvitationAction: serverAction(),
}));
vi.mock('@/actions/users', () => ({
    updateUserAccessAction: serverAction(),
    archiveUserAction: serverAction(),
    restoreUserAction: serverAction(),
}));

const { RestoreButton } = await import('./restore-button');
const { NewUserForm } = await import('./new-user-form');
const { AccessForm } = await import('./access-form');
const { PendingInvitations } = await import('./pending-invitations');

/** Empresa da sessão em que a página foi aberta. */
const WS = TEST_COMPANY_ID;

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

const formTag = (html: string) => formTags(html)[0] ?? '';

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
        const tags = formTags(html);
        expect(tags).toHaveLength(2);
        expectNativePost(tags);
    });

    it('arquivar mantém a confirmação nativa e POST dentro de details', () => {
        const html = renderToString(<AccessForm user={person} workspaceId={WS} />);
        expectNativePost(formTags(html));
        expect(formTags(html)).toHaveLength(2);
        expect(html).toMatch(/<details[^>]*><summary[^>]*>Arquivar pessoa<\/summary>[\s\S]*<form/);
        expect(html.match(/name="workspaceId"/g)).toHaveLength(2);
        expect(html).not.toContain('javascript:');
    });
    it('restaurar faz POST com empresa e identidade vinculada', () => {
        const html = renderToString(
            <RestoreButton id={person.id} name={person.name} workspaceId={WS} />,
        );
        expectNativePost(formTags(html));
        expect(html).toContain(`name="workspaceId" value="${WS}"`);
        expect(html).toContain(`name="id" value="${person.id}"`);
        expect(html).not.toContain('javascript:');
    });

    it('os formulários levam a empresa da página no campo oculto', () => {
        const html = renderToString(<NewUserForm workspaceId={WS} />);
        expect(html).toContain(`<input type="hidden" name="workspaceId" value="${WS}"/>`);
    });
});
