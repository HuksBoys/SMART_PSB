import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');

test('serverless TypeScript config does not require Vite package types', () => {
  const tsconfig = JSON.parse(fs.readFileSync(path.join(root, 'tsconfig.json'), 'utf8'));
  assert.ok(!tsconfig.compilerOptions?.types?.includes('vite/client'));

  const envTypes = fs.readFileSync(path.join(root, 'src/vite-env.d.ts'), 'utf8');
  assert.match(envTypes, /VITE_API_BASE_URL/);
  assert.match(envTypes, /declare module ['"]\*\.css['"]/);
});
