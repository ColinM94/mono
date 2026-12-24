import { type IncomingMessage, type ServerResponse } from 'node:http';
import { resolve } from 'node:path';
import { type Connect, type Plugin } from 'vite';

import {
  type BridgeConfig,
  discoverBridges,
  isValidHost,
  pairWithBridge,
  readBridgeConfig,
  removeBridgeConfig,
  requestBridge,
  writeBridgeConfig,
} from './bridge.ts';
import { createEventHub } from './eventHub.ts';

const MAX_BODY_BYTES = 64 * 1024;

const sendJson = (response: ServerResponse, status: number, body: unknown) => {
  response.statusCode = status;
  response.setHeader('content-type', 'application/json');
  response.end(JSON.stringify(body));
};

const readBody = (request: IncomingMessage) =>
  new Promise<string>((resolveBody, reject) => {
    let body = '';
    request.setEncoding('utf8');
    request.on('data', (chunk: string) => {
      body += chunk;
      if (body.length > MAX_BODY_BYTES) reject(new Error('Request body too large'));
    });
    request.on('end', () => resolveBody(body));
    request.on('error', reject);
  });

const toSummary = (bridge: BridgeConfig | null) =>
  bridge && { host: bridge.host, id: bridge.id, name: bridge.name };

/**
 * Serves `/bridge-api/*` from the Vite dev and preview servers. The browser cannot reach the
 * bridge itself (self-signed HTTPS, no CORS), so this pairs with it, keeps the app key in
 * `.bridge.json`, and forwards CLIP v2 requests and the event stream.
 *
 * - `GET  /status`   the paired bridge, or null
 * - `GET  /discover` bridges found on this network
 * - `POST /pair`     `{ host }`, then poll until the link button is pressed
 * - `POST /forget`   drop the stored key
 * - `GET  /events`   the bridge's event stream (server-sent events)
 * - `*    /clip/...` forwarded to `https://<bridge>/clip/v2/...` with the key
 *
 * `configFile` moves the pairing elsewhere, e.g. to run a second copy against another bridge.
 */
export const huePlugin = (options: { configFile?: string } = {}): Plugin => {
  let configPath = '';
  let bridge: BridgeConfig | null | undefined;
  const events = createEventHub();

  const getBridge = async () => {
    bridge ??= await readBridgeConfig(configPath);
    return bridge;
  };

  const handle = async (request: IncomingMessage, response: ServerResponse) => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const route = `${request.method} ${url.pathname}`;

    if (route === 'GET /status') {
      return sendJson(response, 200, { bridge: toSummary(await getBridge()) });
    }

    if (route === 'GET /discover') {
      return sendJson(response, 200, { bridges: await discoverBridges() });
    }

    if (route === 'POST /pair') {
      const { host } = JSON.parse((await readBody(request)) || '{}') as { host?: string };
      if (!host || !isValidHost(host)) {
        return sendJson(response, 400, { error: 'Enter the bridge’s IP address' });
      }

      const result = await pairWithBridge(host);
      if (result.bridge) {
        bridge = result.bridge;
        events.closeAll();
        await writeBridgeConfig(configPath, result.bridge);
      }

      return sendJson(response, 200, {
        status: result.status,
        bridge: toSummary(result.bridge ?? null),
      });
    }

    if (route === 'POST /forget') {
      bridge = null;
      events.closeAll();
      await removeBridgeConfig(configPath);
      return sendJson(response, 200, { bridge: null });
    }

    const current = await getBridge();
    if (!current) return sendJson(response, 409, { error: 'No bridge is paired' });

    if (route === 'GET /events') return events.addClient(response, current);

    if (url.pathname.startsWith('/clip/') && !url.pathname.includes('..')) {
      const body = request.method === 'GET' ? undefined : await readBody(request);
      const forwarded = await requestBridge(current.host, {
        method: request.method,
        path: `/clip/v2${url.pathname.slice('/clip'.length)}${url.search}`,
        headers: { 'hue-application-key': current.applicationKey },
        body,
      }).catch((error: unknown) => {
        // The bridge did not answer at all, so its event stream is likely dead too.
        events.reportUnreachable();
        throw error;
      });

      response.statusCode = forwarded.status;
      response.setHeader('content-type', forwarded.headers['content-type'] ?? 'application/json');
      return response.end(forwarded.body);
    }

    return sendJson(response, 404, { error: `Unknown route ${route}` });
  };

  const middleware: Connect.NextHandleFunction = (request, response) => {
    handle(request, response).catch((error: unknown) => {
      if (response.headersSent) return response.end();
      sendJson(response, 502, { error: error instanceof Error ? error.message : String(error) });
    });
  };

  return {
    name: 'hue-bridge',
    configResolved: (config) => {
      configPath = resolve(config.root, options.configFile ?? '.bridge.json');
    },
    configureServer: (server) => {
      server.middlewares.use('/bridge-api', middleware);
    },
    configurePreviewServer: (server) => {
      server.middlewares.use('/bridge-api', middleware);
    },
  };
};
