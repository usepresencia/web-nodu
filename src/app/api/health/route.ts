/**
 * Rota de saúde do container do web.
 *
 * @module route
 * @author presencia.com.br
 */
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/** Responde 200 enquanto o servidor Next está de pé. */
export function GET() {
    return NextResponse.json({ status: 'ok' });
}
