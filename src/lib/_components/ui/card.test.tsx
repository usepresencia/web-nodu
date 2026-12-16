/**
 * Testes do Card.
 *
 * @module card.test
 * @author presencia.com.br
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card';

describe('Card', () => {
    it('mostra o título como heading, a descrição e o conteúdo', () => {
        render(
            <Card className="extra" data-testid="card">
                <CardHeader>
                    <CardTitle>Comercial</CardTitle>
                    <CardDescription>Leads e funil.</CardDescription>
                </CardHeader>
                <CardContent>corpo</CardContent>
            </Card>,
        );
        expect(screen.getByRole('heading', { name: 'Comercial' })).toBeTruthy();
        expect(screen.getByText('Leads e funil.')).toBeTruthy();
        expect(screen.getByText('corpo')).toBeTruthy();
        expect(screen.getByTestId('card').className).toContain('extra');
    });
});
