#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const port = process.env.PORT || '3000';
const host = process.env.HOST || '127.0.0.1';
const hasBuild = existsSync(resolve(rootDir, '.next', 'BUILD_ID'));
const mode = process.argv.includes('--dev') ? 'dev' : hasBuild ? 'start' : 'dev';

console.log('');
console.log('  ================================================');
console.log('   SaringSlop Local Studio  (Anti-Slop Compiler)');
console.log('  ================================================');
console.log(`   URL        : http://${host}:${port}`);
console.log(`   Mode       : Local Self-Hosted (${mode === 'start' ? 'Production' : 'Dev'})`);
console.log('   9Router    : http://localhost:20128/v1 (optional)');
console.log('   Privacy    : 100% on your machine (no cloud login)');
console.log('');

const nextBin = resolve(rootDir, 'node_modules', 'next', 'dist', 'bin', 'next');
const child = spawn(process.execPath, [nextBin, mode, '-H', host, '-p', port], {
  cwd: rootDir,
  stdio: 'inherit',
  env: { ...process.env },
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
