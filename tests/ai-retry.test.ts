import assert from 'node:assert/strict';
import test from 'node:test';
import { withGeminiTransientRetry } from '../server/aiChat.js';

test('retries transient Gemini 503 responses then returns the response', async () => {
  let calls = 0;
  const result = await withGeminiTransientRetry(
    async () => {
      calls += 1;
      if (calls < 3) {
        const err = Object.assign(new Error('Gemini unavailable'), { status: 503 });
        throw err;
      }
      return 'ok';
    },
    { delaysMs: [0, 0] }
  );

  assert.equal(result, 'ok');
  assert.equal(calls, 3);
});

test('does not retry a non-transient Gemini 403 response', async () => {
  let calls = 0;
  await assert.rejects(
    withGeminiTransientRetry(
      async () => {
        calls += 1;
        throw Object.assign(new Error('Forbidden'), { status: 403 });
      },
      { delaysMs: [0, 0] }
    )
  );
  assert.equal(calls, 1);
});
