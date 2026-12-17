/**
 * Configuração do Next.js: build standalone para o container.
 *
 * @module next.config
 * @author presencia.com.br
 */
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    output: 'standalone',
    poweredByHeader: false,
    agentRules: false,
    // O proxy não cobre `_next/static`: os cabeçalhos fixos vão aqui (a CSP depende do nonce, fica de fora).
    headers: async () => [
        {
            source: '/_next/static/:path*',
            headers: [
                { key: 'X-Content-Type-Options', value: 'nosniff' },
                { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
            ],
        },
    ],
    experimental: {
        agentUpgrade: false,
        serverActions: { bodySizeLimit: '25mb' },
        // O proxy casa com o POST das Server Actions; sem isto o corpo é cortado em 10 MB.
        proxyClientMaxBodySize: '25mb',
    },
};

export default nextConfig;
