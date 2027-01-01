import { JsonRpcProtocol, RuntimeInitializeApp } from '@stateflowx/runtime';

export default {
  runtime: {
    protocol: new JsonRpcProtocol(),
    store: { type: 'memory' },
    providers: [
      { name: 'openai', provider: 'openai' },
      { name: 'gemini', provider: 'gemini' },
      { name: 'mock', provider: 'mock' },
      { name: 'google-adk', provider: 'google-adk' },
    ],
    services: [],
    execution: {
      enabled: true,
      events: { enabled: true },
      artifacts: { enabled: false },
    },
  },
  apps: [new RuntimeInitializeApp()],
  http: { port: 3000 },
  websocket: { port: 3001, events: true },
};
