# StateFlowX Runtime Host

Run [StateFlowX Runtime](https://www.npmjs.com/package/@stateflowx/runtime) on your machine and call a JavaScript function over HTTP. Start with a greeting, then switch configurations to run client-defined workflows over HTTP and WebSocket.

## Quick start

You'll need Node.js, npm and curl. The greeting uses port 3000 and requires no API key, database or client application. We used Node.js 22.19.0 and npm 11.3.0.

### 1. Install the host

```sh
git clone https://github.com/bws9000/runtime-host-stateflowx-example.git
cd runtime-host-stateflowx-example
npm ci
```

### 2. Start the greeting example

Set [settings.config.json](settings.config.json) to the following value.

```json
{ "config": "server-06.mjs" }
```

From the repository root, run this command and leave the terminal open.

```sh
npm start
```

### 3. Send your first request

In a second terminal, call `greeting.hello`.

```sh
curl -sS --max-time 5 http://127.0.0.1:3000/rpc \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"greeting.hello","params":{"name":"World"}}'
```

You should receive a JSON-RPC response with the same request ID.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": { "message": "Hello, World!" }
}
```

Try changing `World` to your name in the request. You can send it again without restarting the host.

## Write your own method

Here’s the entire application in [apps/greeting.mjs](apps/greeting.mjs).

```js
export default {
  register(context) {
    context.prompt('greeting.hello', ({ name }) => ({
      message: `Hello, ${name}!`,
    }));
  },
};
```

The request’s `method` selects the handler. The handler receives `params` and returns the object you see in `result`. StateFlowX adds the JSON-RPC envelope and the request ID.

To add a second method, put this inside `register(context)`, just below the first call to `context.prompt`.

```js
context.prompt('greeting.goodbye', ({ name }) => ({
  message: `Goodbye, ${name}!`,
}));
```

Stop the host with **Ctrl+C**, run `npm start` again and change the method in your curl command to `greeting.goodbye`. You should see `Goodbye, World!` in the result.

## How the host finds your app

[main.mjs](main.mjs) reads the selected configuration at startup. The greeting profile, [configs/server-06.mjs](configs/server-06.mjs), imports the app and registers it in `apps`.

```js
import { JsonRpcProtocol } from '@stateflowx/runtime';
import greeting from '../apps/greeting.mjs';

export default {
  runtime: { protocol: new JsonRpcProtocol(), store: false },
  apps: [greeting],
  http: { host: '127.0.0.1', port: 3000 },
};
```

To add another app, create a file in `apps/`, import it in the profile and add it to the `apps` array. You can keep the same launcher.

## Run client-defined workflows

Stop the greeting host, change [settings.config.json](settings.config.json) and run `npm start` again.

```json
{ "config": "server-04.mjs" }
```

[server-04.mjs](configs/server-04.mjs) enables in-memory storage, runtime events and the OpenAI, Gemini, mock and Google ADK providers.

| Connection | Address |
| --- | --- |
| HTTP JSON-RPC | `http://localhost:3000/rpc` |
| WebSocket JSON-RPC and events | `ws://localhost:3001` |

Try a provider precheck using the built-in mock provider. This request needs no API key.

```sh
curl -sS --max-time 5 http://localhost:3000/rpc \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":2,"method":"runtime.precheck","params":{"providers":[{"type":"mock"}]}}'
```

Expect `"result":{"success":true}`. This checks the mock provider only. To run a workflow, a [StateFlowX client](https://www.npmjs.com/package/@stateflowx/client) sends its services and flows to `runtime.initialize`, then calls a registered route such as `weather.execute`.

## Environment configuration (optional)

The greeting application and mock provider work without credentials.

To enable live AI providers, copy [.env.example](.env.example) from the repository root. If you already have a `.env` file, edit it instead.

```sh
cp -n .env.example .env
```

Set the keys for the providers you intend to use in `.env`.

| Provider | Environment variable |
| --- | --- |
| Gemini | `GEMINI_API_KEY` |
| OpenAI | `OPENAI_API_KEY` |
| Mock | None required |

Restart the host after changing environment variables. Live prechecks and workflow requests may incur charges.

**Keep credentials on the host. Never commit your `.env` file.**

## Test and troubleshoot

Run `npm test` to exercise the [greeting test](test/greeting.test.mjs). It starts its own HTTP listener and works with either profile selected.

- **Method not found** — Check the method name and selected profile. Restart after changing a file. The greeting belongs to server-06.
- **Port already in use** — Stop the previous host before switching profiles. Both use port 3000.
- **Connection refused** — Check the terminal running `npm start` for startup errors. Send HTTP requests to `/rpc`.
- **Mock response instead of AI-generated output** — Check your provider credentials and runtime logs. If a provider fails, the runtime may fall back to another available provider, including mock.

See the [StateFlowX repository](https://github.com/NewJerseySoftware/stateflowx) for the runtime source.
