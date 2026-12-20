/**
 * Contratos dos cadastros de produtos da empresa.
 * @module product-methods
 * @author presencia.com.br
 */
import { z } from 'zod';
/** Código estável de cadastro. */
export const catalogCodeSchema = z
    .string()
    .min(1, 'Informe o código.')
    .max(40, 'O código pode ter até 40 caracteres.')
    .regex(/^[a-z][a-z0-9_]*$/, 'Use letra minúscula inicial, letras, números e sublinhado.');
/** Nome de cadastro aparado. */
export const catalogNameSchema = z
    .string()
    .trim()
    .min(2, 'O nome precisa ter de 2 a 80 caracteres.')
    .max(80, 'O nome precisa ter de 2 a 80 caracteres.');
/** Método da empresa, incluindo os inativos. */
export const productMethodSchema = z.object({
    id: z.string().uuid(),
    code: z.string(),
    name: z.string(),
    active: z.boolean(),
});
/** Resposta da listagem de métodos. */
export const productMethodsSchema = z.object({ methods: z.array(productMethodSchema) });
/** Método validado da empresa. */
export type ProductMethod = z.infer<typeof productMethodSchema>;
