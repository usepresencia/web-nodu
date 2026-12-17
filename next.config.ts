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
    experimental: {
        agentUpgrade: false,
        serverActions: { bodySizeLimit: '25mb' },
        // O proxy casa com o POST das Server Actions; sem isto o corpo é cortado em 10 MB.
        proxyClientMaxBodySize: '25mb',
    },
};

export default nextConfig;
