/**
 * Testes de form-field.test.
 * @module form-field.test
 * @vitest-environment jsdom
 * @author presencia.com.br
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fieldAria } from '../_utils/field-aria';
import { FormField } from './form-field';
describe('FormField', () => {
    it('liga rótulo, dica e erro ao controle', () => {
        const errors = { price: ['Informe o preço.'] };
        render(
            <FormField id="price-a" label="Preço" field="price" errors={errors} hint="Em reais">
                <input id="price-a" {...fieldAria(errors, 'price', 'price-a', true)} />
            </FormField>,
        );
        const input = screen.getByLabelText('Preço');
        expect(input.getAttribute('aria-invalid')).toBe('true');
        expect(input.getAttribute('aria-describedby')).toBe('price-a-hint price-a-error');
        expect(screen.getByText('Em reais').id).toBe('price-a-hint');
        expect(screen.getByText('Informe o preço.').id).toBe('price-a-error');
    });
    it('omite descrições ausentes', () => {
        expect(fieldAria({}, 'price', 'price-a')).toEqual({
            'aria-invalid': false,
            'aria-describedby': undefined,
        });
    });
});
