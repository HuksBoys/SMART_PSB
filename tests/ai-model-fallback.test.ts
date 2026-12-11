import assert from 'node:assert/strict';
import test from 'node:test';
import { pickWorkingAiModel } from '../server/aiChat.js';

test('falls back to the next model when the first one is transiently unavailable', async () => {
  const attempted: string[] = [];

  const result = await pickWorkingAiModel(
    async (candidate) => {
      attempted.push(candidate);
      if (candidate === 'model-a') {
        throw Object.assign(new Error('unavailable'), { status: 503 });
      }
      return candidate;
    },
    ['model-a', 'model-b']
  );

  assert.equal(result, 'model-b');
  assert.deepEqual(attempted, ['model-a', 'model-b']);
});

test('does not fall back on a non-transient auth failure', async () => {
  let calls = 0;

  await assert.rejects(
    pickWorkingAiModel(
      async () => {
        calls += 1;
        throw Object.assign(new Error('forbidden'), { status: 403 });
      },
      ['model-a', 'model-b']
    )
  );

  assert.equal(calls, 1);
});
