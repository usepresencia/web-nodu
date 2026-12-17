/**
 * Schemas das respostas das rotas de produtos e do valor versionado de um produto.
 *
 * @module products
 * @author presencia.com.br
 */
import { z } from 'zod';

/** Resposta de `PATCH /products/:code`: o produto gravado. */
export const savedProductSchema = z.object({
    code: z.string(),
    name: z.string(),
    method: z.enum(['pulso', 'prova', 'avulso']),
    kind: z.enum(['one_time', 'monthly']),
    priceCents: z.number().int().nonnegative().nullable(),
    active: z.boolean(),
    sortOrder: z.number().int(),
    version: z.number().int(),
});

/** Valor de um produto numa versão do histórico: preço em centavos e se está em uso. */
export const productValueSchema = z.object({
    priceCents: z.number().int().nonnegative().nullable(),
    active: z.boolean(),
});

/** Resposta de `GET /products`. */
export const productsSchema = z.object({ products: z.array(savedProductSchema) });

/** Produto do catálogo, já validado. */
export type Product = z.infer<typeof savedProductSchema>;
