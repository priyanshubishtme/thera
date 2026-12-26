import { openBoard } from './server/diary';
import type { ViteDevServer, PreviewServer } from 'vite';
/// <reference types="vitest/config" />
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

function diary(server:ViteDevServer|PreviewServer) {
  let board:ReturnType<typeof openBoard>|undefined;
  server.httpServer?.once('close',()=>board?.close());
  server.middlewares.use('/api/diary',(req,res)=>{
    try {
      board??=openBoard(process.env.THERA_EPHEMERAL==='1');
      void board.handle(req,res);
    } catch {
      res.statusCode=503;
      res.end();
    }
  });
}

export default defineConfig({
  plugins: [react(), {
    name:'local-diary',
    configureServer:diary,
    configurePreviewServer:diary,
  }],
  build: {
    target: 'es2022',
    sourcemap: false,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    environmentOptions: {
      jsdom: {
        url: 'http://localhost:3000/',
      },
    },
    setupFiles: ['./tests/setup.ts'],
    css: false,
    include: ['tests/**/*.test.{ts,tsx}'],
  },
});
