/**
 * Schema da resposta de `GET /me` da api-nodu.
 *
 * @module me
 * @author presencia.com.br
 */
import { z } from 'zod';

const level = z.enum(['full', 'read']).nullable();

/** Próprio perfil com o nível em cada painel, o acesso ao financeiro e a empresa da NODU. */
export const meSchema = z.object({
    id: z.uuid(),
    email: z.string(),
    name: z.string(),
    roles: z.array(z.enum(['admin', 'sales', 'strategy', 'performance'])),
    panels: z.object({ sales: level, operations: level, traffic: level }),
    financial: z.boolean(),
    hiddenScreens: z.array(z.enum(['sales', 'operations', 'traffic', 'financial', 'dashboards'])),
    workspace: z.object({ id: z.string(), name: z.string() }),
});

/** Próprio perfil validado. */
export type Me = z.infer<typeof meSchema>;
