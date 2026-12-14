/**
 * Junção de classes do Tailwind sem conflito.
 *
 * @module cn
 * @author presencia.com.br
 */
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Junta as classes e, em conflito, mantém a última (ex.: `h-10` com `h-12` fica `h-12`). */
export function cn(...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs));
}
