import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const moduleRoot = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  root: moduleRoot,
  define: {
    __INVOICESHELF_CLIENT__: 'false',
  },
  resolve: {
    alias: {
      vue: resolve(moduleRoot, 'resources/scripts/runtime/vue-shim.ts'),
    },
  },
  plugins: [vue()],
  build: {
    outDir: resolve(moduleRoot, 'dist'),
    emptyOutDir: true,
    lib: {
      entry: resolve(moduleRoot, 'resources/scripts/init.ts'),
      formats: ['es'],
      fileName: () => 'init.js',
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
})
