import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { loadEnvFile } from 'node:process';

export default defineConfig(({ command, isPreview }) => {
  const config = { plugins: [react()] };
  if (command === 'build' || isPreview) return config;

  try {
    loadEnvFile(new URL('../.env', import.meta.url));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  config.server = {
    proxy: { '/api': `http://127.0.0.1:${process.env.PORT || 3001}` },
  };
  return config;
});
