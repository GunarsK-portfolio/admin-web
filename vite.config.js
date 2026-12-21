import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import fs from 'fs'
import path from 'path'

// The dev server's certificate settings, from the shell or the .env files of its mode
const env = loadEnv('development', process.cwd())
const certDir =
  env.VITE_CERT_DIR || path.resolve(import.meta.dirname, '../infrastructure/docker/traefik/certs')
const certFile = env.VITE_CERT_FILE || 'localhost.crt'
const keyFile = env.VITE_KEY_FILE || 'localhost.key'

const keyPath = path.join(certDir, keyFile)
const certPath = path.join(certDir, certFile)
const certExists = fs.existsSync(keyPath) && fs.existsSync(certPath)

// The API paths are same-origin, so the dev server forwards them to the local Traefik gateway as the gateway's own origin
const gateway = 'https://localhost:8443'
const apiProxy = Object.fromEntries(
  ['/admin-api/v1', '/auth/v1', '/files-api/v1', '/messaging-api/v1'].map((prefix) => [
    prefix,
    { target: gateway, changeOrigin: true, secure: false, headers: { origin: gateway } },
  ])
)

export default defineConfig(({ mode }) => ({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    // Disable source maps in production to prevent source code exposure
    // Enable for development and staging for debugging
    sourcemap: mode !== 'production',
  },
  server: {
    port: 8081,
    host: true,
    https: certExists
      ? {
          key: fs.readFileSync(keyPath),
          cert: fs.readFileSync(certPath),
        }
      : false,
    proxy: apiProxy,
  },
}))
