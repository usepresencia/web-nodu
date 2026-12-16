/**
 * Avatar do design system com as iniciais do nome.
 *
 * @module avatar
 * @author presencia.com.br
 */
import { cn } from '@/lib/_utils/cn';
import { initials } from '@/lib/_utils/initials';
import { cva, type VariantProps } from 'class-variance-authority';

/** Classes do avatar: `default` sobre fundo claro, `sidebar` dentro da barra lateral. */
const avatarVariants = cva(
    'inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none',
    {
        variants: {
            variant: {
                default: 'bg-accent text-accent-foreground',
                sidebar: 'bg-sidebar-muted text-sidebar-foreground',
            },
            size: { default: 'size-10 text-sm', sm: 'size-8 text-xs' },
        },
        defaultVariants: { variant: 'default', size: 'default' },
    },
);

/** Nome da pessoa, variante e tamanho. */
type AvatarProps = VariantProps<typeof avatarVariants> & { name: string; className?: string };

/** Círculo com as iniciais; decorativo, o nome fica no texto ao lado. */
export function Avatar({ name, variant, size, className }: AvatarProps) {
    return (
        <span aria-hidden="true" className={cn(avatarVariants({ variant, size, className }))}>
            {initials(name)}
        </span>
    );
}
