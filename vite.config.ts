import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
const mediaProtectionHeaders = {
  'Permissions-Policy': 'display-capture=(), picture-in-picture=()',
}

export default defineConfig({
  plugins: [react()],
  server: {
    headers: mediaProtectionHeaders,
  },
  preview: {
    headers: mediaProtectionHeaders,
  },
})
