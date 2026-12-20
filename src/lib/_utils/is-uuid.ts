/**
 * Validação de identificadores UUID recebidos do cliente.
 *
 * @module is-uuid
 * @author presencia.com.br
 */
import { z } from 'zod';

/** Diz se o texto é um UUID válido, antes de usá-lo em rota ou chamada à API. */
export function isUuid(value: string): boolean {
    return z.uuid().safeParse(value).success;
}
