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
};

export default nextConfig;
