/**
 * Página estática do 429 para quem navega até uma rota limitada (login), na identidade da NODU.
 *
 * @module lib/security/too-many-requests-page
 * @author presencia.com.br
 */

/** Mensagem do 429, igual no JSON e na página. */
export const TOO_MANY_REQUESTS_MESSAGE = 'Muitas tentativas. Aguarde um pouco e tente de novo.';

/** HTML mínimo, sem script; o estilo vai num `<style>` com o nonce do pedido (a CSP bloqueia estilo inline sem ele). */
export function tooManyRequestsHtml(nonce: string): string {
    return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Muitas tentativas | NODU</title>
<style nonce="${nonce}">
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:2rem;box-sizing:border-box;background:#ede8d0;color:#27292b;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center}
main{max-width:28rem}
img{height:2.5rem;width:auto;margin-bottom:1.5rem}
h1{font-size:1.5rem;font-weight:600;margin:0 0 .75rem}
p{margin:0;color:#6b6b65}
</style>
</head>
<body>
<main>
<img src="/brand/nodu-principal-positivo.svg" alt="NODU">
<h1>Muitas tentativas</h1>
<p>${TOO_MANY_REQUESTS_MESSAGE}</p>
</main>
</body>
</html>
`;
}
