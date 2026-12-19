/**
 * Schema da resposta de `GET /me` da api-nodu.
 *
 * @module me
 * @author presencia.com.br
 */
import { z } from 'zod';
import { brandSchema } from './settings';

const level = z.enum(['full', 'read']).nullable();

/** Papel de uma pessoa da equipe. */
export const roleSchema = z.enum(['owner', 'sales', 'strategy', 'performance']);

/** Tela que pode ser escondida de uma pessoa. */
export const screenSchema = z.enum(['sales', 'operations', 'traffic', 'financial', 'dashboards']);

const company = z.object({ id: z.uuid({ version: 'v4' }), name: z.string() });

/** Próprio perfil com o nível em cada painel, o acesso ao financeiro e a empresa da sessão, as empresas com a NODU e a marca da empresa atual. */
export const meSchema = z.object({
    id: z.uuid(),
    email: z.string(),
    name: z.string(),
    roles: z.array(roleSchema),
    panels: z.object({ sales: level, operations: level, traffic: level }),
    financial: z.boolean(),
    hiddenScreens: z.array(screenSchema),
    workspace: company,
    workspaces: z.array(company),
    brand: brandSchema,
});

/** Papel validado. */
export type Role = z.infer<typeof roleSchema>;

/** Próprio perfil validado. */
export type Me = z.infer<typeof meSchema>;

/** Tipo validado de Screen. */
export type Screen = z.infer<typeof screenSchema>;
