import * as esbuild from 'esbuild';
import { copyFileSync, mkdirSync } from 'node:fs';

mkdirSync('dist', { recursive: true });

await esbuild.build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  outfile: 'dist/main.js',
  format: 'iife',
  globalName: 'ChessPgnArchive',
  target: 'es2020',
  banner: {
    js: '// Built by esbuild from src/main.ts. Do not edit dist/ directly.',
  },
  footer: {
    js: [
      '',
      'function fetchNewChessGames() {',
      '  return ChessPgnArchive.fetchNewChessGames();',
      '}',
      '',
      'function resetSyncState() {',
      '  return ChessPgnArchive.resetSyncState();',
      '}',
    ].join('\n'),
  },
});

copyFileSync('src/appsscript.json', 'dist/appsscript.json');
console.log('Build completed: dist/main.js, dist/appsscript.json');
