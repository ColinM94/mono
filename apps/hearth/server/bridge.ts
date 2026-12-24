import { createSocket } from 'node:dgram';
import { type IncomingHttpHeaders } from 'node:http';
import { Agent, request } from 'node:https';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { hostname as getComputerName } from 'node:os';

import { type BridgeSummary, type PairStatus } from '../src/types/bridge.ts';

export interface BridgeConfig extends BridgeSummary {
  applicationKey: string;
}

interface BridgeResponse {
  status: number;
  headers: IncomingHttpHeaders;
  body: string;
}

/**
 * Hue bridges serve HTTPS with a certificate from Signify's own CA, which Node does not trust,
 * so certificate checks are off. The bridge is only ever reached on the local network.
 */
export const bridgeAgent = new Agent({ rejectUnauthorized: false, keepAlive: true, maxSockets: 4 });

const HOST_PATTERN = /^[\w.-]+(:\d{1,5})?$/;

export const isValidHost = (host: string) => HOST_PATTERN.test(host);

export const splitHost = (host: string) => {
  const [hostname, port] = host.split(':');
  return { hostname, port: port ? Number(port) : 443 };
};

export const requestBridge = (
  host: string,
  options: {
    method?: string;
    path: string;
    headers?: Record<string, string>;
    body?: string;
    timeout?: number;
  },
) =>
  new Promise<BridgeResponse>((resolve, reject) => {
    const headers: Record<string, string | number> = { ...options.headers };

    if (options.body !== undefined) {
      headers['content-type'] = 'application/json';
      headers['content-length'] = Buffer.byteLength(options.body);
    }

    const outgoing = request(
      {
        ...splitHost(host),
        method: options.method ?? 'GET',
        path: options.path,
        headers,
        agent: bridgeAgent,
      },
      (incoming) => {
        const chunks: Buffer[] = [];
        incoming.on('data', (chunk: Buffer) => chunks.push(chunk));
        incoming.on('error', reject);
        incoming.on('end', () => {
          clearTimeout(deadline);
          resolve({
            status: incoming.statusCode ?? 502,
            headers: incoming.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          });
        });
      },
    );

    // One deadline for the whole request. The socket's own `timeout` is an idle timer that restarts
    // after the TCP connect, so a bridge that never finishes the TLS handshake took twice as long.
    const deadline = setTimeout(
      () => outgoing.destroy(new Error(`The bridge at ${host} did not respond`)),
      options.timeout ?? 10_000,
    );
    outgoing.on('error', (error) => {
      clearTimeout(deadline);
      reject(error);
    });
    outgoing.end(options.body);
  });

/** Reads the bridge's public config, which needs no key. Throws if the host is not a Hue bridge. */
export const getBridgeSummary = async (host: string): Promise<BridgeSummary> => {
  const response = await requestBridge(host, { path: '/api/0/config', timeout: 4000 });
  let config: { name?: string; bridgeid?: string } = {};

  try {
    config = JSON.parse(response.body);
  } catch {
    // Handled below
  }

  if (!config.bridgeid) throw new Error(`${host} is not a Hue bridge`);

  return { host, id: config.bridgeid, name: config.name ?? 'Hue Bridge' };
};

/** A DNS query for `_hue._tcp.local`, asking for answers by unicast (RFC 6762, section 5.4). */
const HUE_MDNS_QUERY = (() => {
  const header = Buffer.alloc(12);
  header.writeUInt16BE(1, 4); // One question

  const labels = ['_hue', '_tcp', 'local'].map((label) =>
    Buffer.concat([Buffer.from([label.length]), Buffer.from(label)]),
  );
  // Name terminator, type PTR (12), class IN (1) with the unicast-response bit
  return Buffer.concat([header, ...labels, Buffer.from([0, 0, 12, 0x80, 1])]);
})();

/** Asks the local network for Hue bridges over mDNS. Only bridges answer this query. */
const findBridgesByMdns = (timeout = 2000) =>
  new Promise<string[]>((resolveHosts) => {
    const hosts = new Set<string>();
    const socket = createSocket({ type: 'udp4', reuseAddr: true });
    let isDone = false;

    const finish = () => {
      if (isDone) return;
      isDone = true;
      socket.close();
      resolveHosts([...hosts]);
    };

    const sendQuery = () => {
      if (!isDone) socket.send(HUE_MDNS_QUERY, 5353, '224.0.0.251', () => undefined);
    };

    socket.on('message', (message, remote) => {
      const isAnswer = message.length > 12 && message.readUInt16BE(2) & 0x8000;
      if (isAnswer && message.readUInt16BE(6) > 0) hosts.add(remote.address);
    });
    socket.on('error', finish);
    socket.bind(0, () => {
      sendQuery();
      setTimeout(sendQuery, 300); // Again, in case the first packet is lost
      setTimeout(finish, timeout);
    });
  });

/** Asks Signify's discovery service for bridges that share this network's public IP. */
const findBridgesByCloud = async () => {
  try {
    const response = await fetch('https://discovery.meethue.com/', {
      signal: AbortSignal.timeout(5000),
    });
    // It allows one lookup every 15 minutes or so, and answers 429 otherwise.
    if (!response.ok) return [];

    const found = (await response.json()) as { internalipaddress: string; port?: number }[];
    return found.map(({ internalipaddress, port }) =>
      port && port !== 443 ? `${internalipaddress}:${port}` : internalipaddress,
    );
  } catch {
    return [];
  }
};

/** Bridges found over mDNS or by Signify's discovery service, each confirmed by asking it. */
export const discoverBridges = async (): Promise<BridgeSummary[]> => {
  const [local, cloud] = await Promise.all([findBridgesByMdns(), findBridgesByCloud()]);
  const results = await Promise.allSettled(
    [...new Set([...local, ...cloud])].map(getBridgeSummary),
  );

  const bridges = new Map<string, BridgeSummary>();
  for (const result of results) {
    if (result.status === 'fulfilled' && !bridges.has(result.value.id)) {
      bridges.set(result.value.id, result.value);
    }
  }

  return [...bridges.values()];
};

/** Asks the bridge for an app key. It only grants one within 30 seconds of its link button being pressed. */
export const pairWithBridge = async (
  host: string,
): Promise<{ status: PairStatus; bridge?: BridgeConfig }> => {
  const summary = await getBridgeSummary(host);
  const computerName =
    getComputerName()
      .replace(/[^\w-]/g, '')
      .slice(0, 19) || 'computer';

  const response = await requestBridge(host, {
    method: 'POST',
    path: '/api',
    body: JSON.stringify({ devicetype: `hearth#${computerName}` }),
  });

  const [result] = JSON.parse(response.body) as [
    { success?: { username: string }; error?: { type: number; description: string } },
  ];

  if (result?.success?.username) {
    return { status: 'paired', bridge: { ...summary, applicationKey: result.success.username } };
  }

  if (result?.error?.type === 101) return { status: 'linkButtonNotPressed' };

  throw new Error(result?.error?.description ?? 'The bridge refused to pair');
};

export const readBridgeConfig = async (path: string): Promise<BridgeConfig | null> => {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch {
    return null;
  }
};

export const writeBridgeConfig = (path: string, config: BridgeConfig) =>
  writeFile(path, `${JSON.stringify(config, null, 2)}\n`);

export const removeBridgeConfig = (path: string) => rm(path, { force: true });
