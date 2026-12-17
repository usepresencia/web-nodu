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
    experimental: { agentUpgrade: false, serverActions: { bodySizeLimit: '25mb' } },
};

export default nextConfig;
