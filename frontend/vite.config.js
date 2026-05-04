import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react({
    jsxRuntime: 'automatic',
  })],
  test: {
    globals: true,
    environment: "jsdom", //or which ever runtime enviroment you're using
    setupFiles: './src/test/setup.js',
  },
})
