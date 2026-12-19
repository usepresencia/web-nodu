/**
 * Testes das ações de invitations.
 * @module invitations.test
 * @author presencia.com.br
 */
import { ApiError } from '@/lib/api/errors';
import { describe, expect, it } from 'vitest';
import { accessActionsTest } from './access-actions.test-support';
const {
    requireRoles,
    apiSend,
    revalidatePath,
    auth,
    accessManagement,
    cancelInvitationAction,
    inviteUserAction,
    resendInvitationAction,
    INVITATION,
    WS,
    companyForm,
    unavailable,
    inviteForm,
} = accessActionsTest;
describe('inviteUserAction', () => {
    it('convidar chama o auth com o papel e mostra "Convite enviado."', async () => {
        auth.invite.mockResolvedValue({ id: INVITATION, emailSent: true });
        await expect(inviteUserAction(null, inviteForm())).resolves.toEqual({
            ok: true,
            message: 'Convite enviado.',
        });
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(accessManagement).toHaveBeenCalledWith('tok', WS);
        expect(auth.invite).toHaveBeenCalledWith({
            name: 'Bia Souza',
            email: 'bia@presencia.com.br',
            role: 'strategy',
        });
        expect(apiSend).not.toHaveBeenCalled();
        expect(revalidatePath).toHaveBeenCalledWith('/config/usuarios');
    });

    it('convite criado sem e-mail avisa para reenviar', async () => {
        auth.invite.mockResolvedValue({ id: INVITATION, emailSent: false });
        await expect(inviteUserAction(null, inviteForm())).resolves.toEqual({
            ok: true,
            message: 'Convite criado, mas o e-mail não saiu. Use Reenviar nos convites pendentes.',
        });
    });

    it.each([
        [{ name: 'B' }, 'name', 'O nome precisa ter de 2 a 80 caracteres.'],
        [{ email: 'bia@' }, 'email', 'Informe um e-mail válido.'],
        [{ role: 'admin' }, 'role', 'Escolha o papel da pessoa.'],
    ])('valida antes de chamar o auth (%j)', async (overrides, field, message) => {
        const result = await inviteUserAction(null, inviteForm(overrides));
        expect(result).toMatchObject({
            ok: false,
            message: 'Revise as informações e tente novamente.',
            fieldErrors: { [field]: [message] },
        });
        expect(auth.invite).not.toHaveBeenCalled();
    });

    it('auth indisponível ao convidar mostra a mensagem e mantém os campos', async () => {
        auth.invite.mockRejectedValue(unavailable());
        await expect(inviteUserAction(null, inviteForm())).resolves.toEqual({
            ok: false,
            message: 'Não foi possível falar com o login central. Tente de novo.',
            values: {
                name: ['Bia Souza'],
                email: ['Bia@Presencia.com.br'],
                role: ['strategy'],
                workspaceId: [WS],
            },
        });
        expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('recusa do auth (já tem acesso) volta com a mensagem dele', async () => {
        auth.invite.mockRejectedValue(
            new ApiError(409, 'ALREADY_MEMBER', 'Esta pessoa já tem acesso.'),
        );
        await expect(inviteUserAction(null, inviteForm())).resolves.toMatchObject({
            ok: false,
            message: 'Esta pessoa já tem acesso.',
        });
    });

    it('não chama o auth sem o papel owner', async () => {
        requireRoles.mockRejectedValue(new Error('NEXT_NOT_FOUND'));
        await expect(inviteUserAction(null, inviteForm())).rejects.toThrow('NEXT_NOT_FOUND');
        expect(auth.invite).not.toHaveBeenCalled();
    });
});

describe('convites pendentes', () => {
    it('reenviar chama o auth e confirma o envio', async () => {
        auth.resend.mockResolvedValue({ id: INVITATION, emailSent: true });
        await expect(resendInvitationAction(INVITATION, null, companyForm())).resolves.toEqual({
            ok: true,
            message: 'Convite reenviado.',
        });
        expect(requireRoles).toHaveBeenCalledWith('owner');
        expect(auth.resend).toHaveBeenCalledWith(INVITATION);
        expect(revalidatePath).toHaveBeenCalledWith('/config/usuarios');
    });

    it('reenviar antes de 60 s mostra a mensagem do auth', async () => {
        auth.resend.mockRejectedValue(
            new ApiError(429, 'INVITATION_COOLDOWN', 'Aguarde um minuto para reenviar o convite.'),
        );
        await expect(resendInvitationAction(INVITATION, null, companyForm())).resolves.toEqual({
            ok: false,
            message: 'Aguarde um minuto para reenviar o convite.',
        });
    });

    it('reenvio sem e-mail avisa', async () => {
        auth.resend.mockResolvedValue({ id: INVITATION, emailSent: false });
        await expect(resendInvitationAction(INVITATION, null, companyForm())).resolves.toEqual({
            ok: false,
            message: 'O convite foi renovado, mas o e-mail não saiu. Tente de novo mais tarde.',
        });
    });

    it('cancelar chama o auth e revalida a lista', async () => {
        auth.cancel.mockResolvedValue(undefined);
        await expect(cancelInvitationAction(INVITATION, null, companyForm())).resolves.toEqual({
            ok: true,
            message: 'Convite cancelado.',
        });
        expect(auth.cancel).toHaveBeenCalledWith(INVITATION);
        expect(revalidatePath).toHaveBeenCalledWith('/config/usuarios');
    });

    it('id de convite inválido não chama o auth', async () => {
        await expect(cancelInvitationAction('x', null, companyForm())).resolves.toEqual({
            ok: false,
            message: 'Convite não encontrado.',
        });
        await expect(resendInvitationAction('x', null, companyForm())).resolves.toEqual({
            ok: false,
            message: 'Convite não encontrado.',
        });
        expect(auth.cancel).not.toHaveBeenCalled();
        expect(auth.resend).not.toHaveBeenCalled();
    });
});
