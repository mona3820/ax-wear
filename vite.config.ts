import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the site works from any Pages path (/ax-wear/).
export default defineConfig({
    base: './',
    plugins: [react()],
    build: {
        assetsDir: '',
        rollupOptions: {
            output: {
                assetFileNames: 'asset-[name]-[hash][extname]',
                chunkFileNames: 'asset-[name]-[hash].js',
                entryFileNames: 'asset-[name]-[hash].js',
            },
        },
    },
});
