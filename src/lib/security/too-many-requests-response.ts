/**
 * Respostas de limite de requisições.
 *
 * @module too-many-requests-response
 * @author presencia.com.br
 */
import { NextResponse, type NextRequest } from 'next/server';
import { TOO_MANY_REQUESTS_MESSAGE } from './too-many-requests';
import { tooManyRequestsHtml } from './too-many-requests-page';
const isPageNavigation = (request: NextRequest) =>
    request.headers.get('sec-fetch-mode') === 'navigate' ||
    (request.headers.get('accept') ?? '').includes('text/html');
/** Monta a resposta 429 conforme o tipo da requisição. */
export function tooManyRequestsResponse(request: NextRequest, nonce: string, retryAfter: number) {
    const init = { status: 429, headers: { 'Retry-After': String(retryAfter) } };
    if (request.headers.has('next-action')) {
        return new NextResponse(TOO_MANY_REQUESTS_MESSAGE, {
            ...init,
            headers: { ...init.headers, 'Content-Type': 'text/plain' },
        });
    }
    return isPageNavigation(request)
        ? new NextResponse(tooManyRequestsHtml(nonce), {
              ...init,
              headers: { ...init.headers, 'Content-Type': 'text/html; charset=utf-8' },
          })
        : NextResponse.json(
              { code: 'TOO_MANY_REQUESTS', message: TOO_MANY_REQUESTS_MESSAGE },
              init,
          );
}
