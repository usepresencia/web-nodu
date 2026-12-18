/**
 * Normalização de URLs.
 *
 * @module url
 * @author presencia.com.br
 */
/** Remove barras finais da URL. */
export const withoutTrailingSlash = (url: string) => url.replace(/\/+$/, '');
