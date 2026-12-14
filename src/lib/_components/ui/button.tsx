/**
 * Botão do design system, com as variantes e tamanhos do Penpot.
 *
 * @module button
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

/** Classes do botão por variante e tamanho. */
const buttonVariants = cva(
    'focus-visible:ring-ring inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
    {
        variants: {
            variant: {
                default: 'bg-primary text-primary-foreground hover:bg-primary/90',
                save: 'bg-primary text-primary-foreground hover:bg-primary/90 font-semibold',
                cancel: 'text-muted-foreground hover:text-foreground bg-transparent',
                destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
                outline: 'border-input bg-background hover:bg-muted border',
                secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
                ghost: 'hover:bg-muted',
                link: 'text-primary underline-offset-4 hover:underline',
            },
            size: {
                sm: 'h-9 px-3',
                default: 'h-10 px-4',
                lg: 'h-11 px-8',
                action: 'h-12 px-4 sm:px-6',
                icon: 'size-10',
                block: 'h-10 w-full px-4',
            },
        },
        defaultVariants: { variant: 'default', size: 'default' },
    },
);

/** Propriedades do botão; com `asChild`, as classes vão para o elemento filho (ex.: um link). */
type ButtonProps = ComponentProps<'button'> &
    VariantProps<typeof buttonVariants> & { asChild?: boolean };

/** Botão com variante e tamanho do design system. */
export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
    const Component = asChild ? Slot : 'button';
    return <Component className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}
