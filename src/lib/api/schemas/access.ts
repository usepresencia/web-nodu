/**
 * Schemas das respostas da API de gestão de acesso do login central.
 *
 * @module access
 * @author presencia.com.br
 */
import { z } from 'zod';

/** Convite como o login central o devolve. */
export const invitationSchema = z.object({
    id: z.string().min(1),
    email: z.string(),
    name: z.string(),
    role: z.string(),
    status: z.enum(['pending', 'accepted', 'revoked', 'expired']),
    expiresAt: z.iso.datetime({ offset: true }),
    expired: z.boolean(),
    lastSentAt: z.iso.datetime({ offset: true }),
});

/** Convite criado ou reenviado, com o resultado do envio do e-mail. */
export const sentInvitationSchema = invitationSchema.extend({ emailSent: z.boolean() });

/** Vínculo de uma pessoa com a NODU no login central. */
export const memberSchema = z.object({
    identityId: z.string().min(1),
    email: z.string().nullable(),
    name: z.string().nullable(),
    role: z.string(),
    status: z.enum(['active', 'disabled']),
});

/** Resposta da listagem: vínculos e convites do workspace da agência. */
export const membersSchema = z.object({
    members: z.array(memberSchema),
    invitations: z.array(invitationSchema),
});

/** Um convite. */
export type Invitation = z.infer<typeof invitationSchema>;
