import { defineConfig } from 'vitest/config';

// Sem @vitejs/plugin-react: o Vite já transforma JSX/TSX (runtime automático).
// O plugin só traria Fast Refresh no dev, que não justifica a dependência extra.
export default defineConfig({
  build: {
    // Sem source maps em produção: o código é público, mas não há motivo para servir mapas.
    sourcemap: false,
    // Nunca embutir assets como data: URI. A CSP (font-src/img-src 'self') bloquearia.
    assetsInlineLimit: 0,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
});
