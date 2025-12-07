import { defineConfig } from 'vite';
import fs from 'fs';
import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const certDir = path.resolve(__dirname, 'certs');
const keyPath = path.join(certDir, 'localhost-key.pem');
const certPath = path.join(certDir, 'localhost.pem');

let httpsConfig: { key: Buffer; cert: Buffer } | undefined;

if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
  try {
    httpsConfig = {
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath),
    };
  } catch (error) {
    console.warn('Warning: No se pudieron cargar los certificados SSL. El servidor iniciará sin HTTPS.');
    console.warn('Genera los certificados con: npm run generate-ssl');
  }
} else {
  console.warn('Warning: Los certificados SSL no se encontraron en ./certs/');
  console.warn('Genera los certificados con: npm run generate-ssl');
  console.warn('El servidor iniciará sin HTTPS.');
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    ...(httpsConfig && { https: httpsConfig }),
    host: 'localhost',
    port: 5173,
    hmr: httpsConfig ? {
      protocol: 'wss',
      host: 'localhost',
      port: 5173,
    } : {
      protocol: 'ws',
      host: 'localhost',
      port: 5173,
    },
  },
});
