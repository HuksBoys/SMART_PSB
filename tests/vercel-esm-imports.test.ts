import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const runtimeFiles = [
  'api/index.ts',
  'server/apiRouter.ts',
  'server/aiChat.ts',
  'server/auth.ts',
  'server/db.ts',
  'server/smartRepo.ts',
  'src/utils/smart.ts',
  'src/data/initialData.ts',
  'src/types/spk.ts',
];

test('Vercel Node ESM runtime imports use emitted .js extensions', () => {
  const missingJsExtension: string[] = [];
  const importPattern = /import\s+(?!type\b)[\s\S]*?from\s+['"](\.{1,2}\/[^'"]+)['"]/g;

  for (const relativeFile of runtimeFiles) {
    const source = fs.readFileSync(path.join(root, relativeFile), 'utf8');
    for (const match of source.matchAll(importPattern)) {
      if (!match[1].endsWith('.js')) missingJsExtension.push(`${relativeFile}: ${match[1]}`);
    }
  }

  assert.deepEqual(missingJsExtension, []);
});
