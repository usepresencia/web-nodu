/**
 * Testes do rótulo do design system.
 *
 * @module label.test
 * @vitest-environment jsdom
 * @author presencia.com.br
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Input } from './input';
import { Label } from './label';

describe('Label', () => {
    it('nomeia o campo associado', () => {
        render(
            <>
                <Label htmlFor="nome">Nome</Label>
                <Input id="nome" />
            </>,
        );
        expect(screen.getByLabelText('Nome')).toBeTruthy();
    });
});
