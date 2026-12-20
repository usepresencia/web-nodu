/**
 * Utilitários compartilhados de form-field.
 *
 * @module form-field
 * @author presencia.com.br
 */
import { Label } from '@/lib/_components/ui/label';
import type { ReactNode } from 'react';
import { FieldError } from './field-error';
/** Agrupa rótulo, controle, dica e erro com identificadores coerentes. */
export function FormField({
    id,
    label,
    field,
    errors,
    hint,
    className = 'flex flex-col gap-2',
    children,
}: {
    id: string;
    label: string;
    field: string;
    errors: Record<string, string[]>;
    hint?: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <div className={className}>
            <Label htmlFor={id}>{label}</Label>
            {children}
            {hint && (
                <p id={`${id}-hint`} className="text-muted-foreground text-sm">
                    {hint}
                </p>
            )}
            <FieldError field={field} errors={errors} id={`${id}-error`} />
        </div>
    );
}
