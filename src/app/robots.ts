/**
 * Regras para robôs de busca: o app é privado.
 *
 * @module robots
 * @author presencia.com.br
 */
import type { MetadataRoute } from 'next';

/** Barra todos os buscadores. */
export default function robots(): MetadataRoute.Robots {
    return { rules: { userAgent: '*', disallow: '/' } };
}
