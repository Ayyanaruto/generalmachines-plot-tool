import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // maplibre-gl spins up its own Worker via import.meta.url; esbuild's
    // dev-time pre-bundling rewrites that path and breaks the worker.
    exclude: ['maplibre-gl'],
  },
  resolve: {
    alias: {
      // @mapbox/mapbox-gl-draw imports 'mapbox-gl' internally; aliasing it to
      // maplibre-gl avoids pulling in an actual Mapbox dependency while
      // keeping the draw tool working against the MapLibre instance we use.
      'mapbox-gl': 'maplibre-gl',
    },
  },
})
