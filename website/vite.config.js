import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

/**
 * Plugin Vite virtuel : injecte directement le contenu réel de
 * onshape/commodo_simracing.fs et firmware/CommodoSimRacing/CommodoSimRacing.ino
 * sans dupliquer les fichiers sources.
 */
function virtualSourceFilesPlugin() {
  const virtualId = 'virtual:source-files';
  const resolvedId = '\0' + virtualId;

  return {
    name: 'virtual-source-files',
    resolveId(id) {
      if (id === virtualId) return resolvedId;
    },
    load(id) {
      if (id === resolvedId) {
        const fsPath = path.join(projectRoot, 'onshape', 'commodo_simracing.fs');
        const inoPath = path.join(projectRoot, 'firmware', 'CommodoSimRacing', 'CommodoSimRacing.ino');
        const fsCode = fs.existsSync(fsPath) ? fs.readFileSync(fsPath, 'utf-8') : '';
        const inoCode = fs.existsSync(inoPath) ? fs.readFileSync(inoPath, 'utf-8') : '';
        return `
          export const FEATURESCRIPT_CODE = ${JSON.stringify(fsCode)};
          export const ARDUINO_INO_CODE = ${JSON.stringify(inoCode)};
        `;
      }
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || './',
  plugins: [react(), virtualSourceFilesPlugin()],
});

