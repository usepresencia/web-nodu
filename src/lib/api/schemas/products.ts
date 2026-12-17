/**
 * Schema da resposta de `GET /products`.
 *
 * @module products
 * @author presencia.com.br
 */
import { z } from 'zod';

const productSchema = z.object({
    code: z.string(),
    name: z.string(),
    method: z.enum(['pulso', 'prova', 'avulso']),
    kind: z.enum(['one_time', 'monthly']),
    priceCents: z.number().int().nonnegative().nullable(),
    active: z.boolean(),
    sortOrder: z.number().int(),
    version: z.number().int(),
});

/** Resposta de `GET /products`. */
export const productsSchema = z.object({ products: z.array(productSchema) });

/** Produto do catálogo, já validado. */
export type Product = z.infer<typeof productSchema>;
