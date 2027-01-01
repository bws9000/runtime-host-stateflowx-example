import { JsonRpcProtocol } from '@stateflowx/runtime';
import greeting from '../apps/greeting.mjs';

export default {
  runtime: {
    protocol: new JsonRpcProtocol(),
    store: false,
  },
  apps: [greeting],
  http: { host: '127.0.0.1', port: 3000 },
};
