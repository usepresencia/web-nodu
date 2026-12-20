/**
 * Lista de escolha nativa do design system, que envia o valor em um formulário comum.
 *
 * @module select
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import type { ComponentProps } from 'react';
import { inputVariants } from './input';

/** Lista de escolha `<select>` com o estilo do campo de texto. */
export function Select({ className, ...props }: ComponentProps<'select'>) {
    return <select className={cn(inputVariants({ className }))} {...props} />;
}
