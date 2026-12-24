import { type ClientRequest, type ServerResponse } from 'node:http';
import { Agent, request } from 'node:https';

import { type BridgeConfig, requestBridge, splitHost } from './bridge.ts';

// A separate agent so the long-lived stream never takes a socket from ordinary requests.
const streamAgent = new Agent({ rejectUnauthorized: false });

const RECONNECT_DELAY = 3000;
const HEARTBEAT_INTERVAL = 25_000;
const HEALTH_CHECK_INTERVAL = 10_000;
const HEALTH_CHECK_TIMEOUT = 4000;

/**
 * Keeps one event stream open to the bridge while any browser is listening, and relays each
 * message to all of them. Sends `resync` when the stream (re)connects and `bridge-offline` when it
 * drops, so browsers know to reload state they may have missed.
 *
 * A stream to a bridge that vanished (its network went away) is not closed, it just goes quiet, so
 * the bridge is also asked for its config every few seconds and the stream dropped if it does not answer.
 */
export const createEventHub = () => {
  const clients = new Set<ServerResponse>();
  let bridge: BridgeConfig | null = null;
  let upstream: ClientRequest | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let heartbeatTimer: ReturnType<typeof setInterval> | undefined;
  let healthCheckTimer: ReturnType<typeof setInterval> | undefined;

  const broadcast = (message: string) => {
    for (const client of clients) client.write(message);
  };

  const stop = () => {
    clearTimeout(retryTimer);
    clearInterval(heartbeatTimer);
    clearInterval(healthCheckTimer);
    retryTimer = undefined;
    heartbeatTimer = undefined;
    healthCheckTimer = undefined;

    const current = upstream;
    upstream = null;
    current?.destroy();
  };

  const scheduleReconnect = () => {
    upstream = null;
    if (!clients.size || retryTimer) return;

    broadcast('event: bridge-offline\ndata: {}\n\n');
    retryTimer = setTimeout(() => {
      retryTimer = undefined;
      connect();
    }, RECONNECT_DELAY);
  };

  /** Ends the stream as if it had failed: browsers hear `bridge-offline` and it is retried. */
  const dropUpstream = () => upstream?.destroy();

  const checkHealth = () => {
    if (!upstream || !bridge) return;

    const checked = upstream;
    requestBridge(bridge.host, { path: '/api/0/config', timeout: HEALTH_CHECK_TIMEOUT }).catch(
      () => {
        if (upstream === checked) dropUpstream();
      },
    );
  };

  const connect = () => {
    if (upstream || !bridge || !clients.size) return;

    heartbeatTimer ??= setInterval(() => broadcast(': heartbeat\n\n'), HEARTBEAT_INTERVAL);
    healthCheckTimer ??= setInterval(checkHealth, HEALTH_CHECK_INTERVAL);

    const outgoing = request(
      {
        ...splitHost(bridge.host),
        path: '/eventstream/clip/v2',
        headers: { accept: 'text/event-stream', 'hue-application-key': bridge.applicationKey },
        agent: streamAgent,
      },
      (incoming) => {
        if (incoming.statusCode !== 200) {
          incoming.resume();
          outgoing.destroy();
          return;
        }

        broadcast('event: resync\ndata: {}\n\n');

        let buffer = '';
        incoming.setEncoding('utf8');
        incoming.on('data', (chunk: string) => {
          buffer += chunk.replace(/\r\n?/g, '\n');

          let end = buffer.indexOf('\n\n');
          while (end !== -1) {
            const message = buffer.slice(0, end + 2);
            buffer = buffer.slice(end + 2);
            if (message.includes('data:')) broadcast(message);
            end = buffer.indexOf('\n\n');
          }
        });
      },
    );

    // Both can fire for one failure; only the first, while this is still the live stream, counts.
    const handleEnd = () => {
      if (upstream === outgoing) scheduleReconnect();
    };
    outgoing.on('close', handleEnd);
    outgoing.on('error', handleEnd);
    outgoing.end();

    upstream = outgoing;
  };

  return {
    addClient: (response: ServerResponse, config: BridgeConfig) => {
      response.writeHead(200, {
        'content-type': 'text/event-stream',
        'cache-control': 'no-cache',
        connection: 'keep-alive',
      });
      response.write(': connected\n\n');

      clients.add(response);
      response.on('close', () => {
        clients.delete(response);
        if (!clients.size) stop();
      });

      if (bridge?.host !== config.host || bridge.applicationKey !== config.applicationKey) {
        stop();
        bridge = config;
      }

      connect();
    },

    /** For when another request found the bridge unreachable, so browsers hear of it at once. */
    reportUnreachable: dropUpstream,

    /** Ends every browser's stream, for when the bridge is forgotten. */
    closeAll: () => {
      stop();
      bridge = null;
      for (const client of clients) client.end();
      clients.clear();
    },
  };
};
