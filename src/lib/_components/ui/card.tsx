/**
 * Card do design system, com as medidas do componente Card do Penpot.
 *
 * @module card
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import type { ComponentProps } from 'react';

/** Superfície com borda, raio grande e espaçamento interno de 24. */
export function Card({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'bg-card text-card-foreground flex flex-col gap-4 rounded-lg border p-6',
                className,
            )}
            {...props}
        />
    );
}

/** Bloco do título e da descrição. */
export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
    return <div className={cn('flex flex-col gap-1', className)} {...props} />;
}

/** Título do card. */
export function CardTitle({ className, ...props }: ComponentProps<'h3'>) {
    return <h3 className={cn('text-base font-semibold', className)} {...props} />;
}

/** Descrição de apoio do card. */
export function CardDescription({ className, ...props }: ComponentProps<'p'>) {
    return <p className={cn('text-muted-foreground text-sm', className)} {...props} />;
}

/** Conteúdo do card. */
export function CardContent({ className, ...props }: ComponentProps<'div'>) {
    return <div className={cn(className)} {...props} />;
}
