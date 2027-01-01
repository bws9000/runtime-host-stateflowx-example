import assert from 'node:assert/strict';
import test from 'node:test';
import { bootstrapRuntimeHost } from '@stateflowx/runtime';
import profile from '../configs/server-06.mjs';

test('greeting.hello returns the greeting and original request ID', { timeout: 10000 }, async () => {
  const host = await bootstrapRuntimeHost({
    ...profile,
    http: { ...profile.http, port: 0 },
  });
  try {
    const response = await fetch(`http://127.0.0.1:${host.http.port}/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0', id: 17, method: 'greeting.hello', params: { name: 'World' },
      }),
      signal: AbortSignal.timeout(5000),
    });
    assert.ok(response.ok, `HTTP ${response.status}`);
    assert.deepEqual(await response.json(), {
      jsonrpc: '2.0', id: 17, result: { message: 'Hello, World!' },
    });
  } finally {
    await host.close();
  }
});
