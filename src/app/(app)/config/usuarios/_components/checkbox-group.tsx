/**
 * Grupo de caixas de seleção com legenda.
 * @module checkbox-group
 * @author presencia.com.br
 */
import { Checkbox } from '@/lib/_components/ui/checkbox';
import { Label } from '@/lib/_components/ui/label';
/** Mostra um grupo de marcações com legenda. */
export function CheckboxGroup({
    legend,
    name,
    options,
    checked,
}: {
    legend: string;
    name: string;
    options: { value: string; label: string }[];
    checked: (value: string) => boolean;
}) {
    return (
        <fieldset className="flex flex-col gap-2">
            <legend className="text-sm font-medium">{legend}</legend>
            {options.map(option => (
                <Label key={option.value} className="flex items-center gap-2 font-normal">
                    <Checkbox
                        name={name}
                        value={option.value}
                        defaultChecked={checked(option.value)}
                    />
                    {option.label}
                </Label>
            ))}
        </fieldset>
    );
}
