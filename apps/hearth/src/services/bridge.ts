import { useBridgeStore } from 'stores/bridgeStore.ts';
import { type BridgeSummary, type PairStatus } from 'types/bridge.ts';
import {
  type HueEvent,
  type HueResource,
  type Patch,
  type ResourceOfType,
  type ResourceType,
} from 'types/hue.ts';
import { mergeDeep } from 'utils/object.ts';

const API = '/bridge-api';

/**
 * The bridge rejects bursts: about 10 commands a second to lights, 1 a second to groups.
 * Updates to one resource inside its interval are merged and sent once it has passed.
 */
const SEND_INTERVALS: Partial<Record<ResourceType, number>> = {
  light: 100,
  grouped_light: 1000,
};

export const UNAUTHORISED_MESSAGE = 'The bridge no longer accepts this app. Pair it again.';

export const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const requestJson = async <T>(path: string, init: { method?: string; body?: unknown } = {}) => {
  const hasBody = init.body !== undefined;
  const response = await fetch(`${API}${path}`, {
    method: init.method ?? 'GET',
    headers: hasBody ? { 'content-type': 'application/json' } : undefined,
    body: hasBody ? JSON.stringify(init.body) : undefined,
  });

  let json: { error?: string; errors?: { description: string }[] } = {};
  try {
    json = await response.json();
  } catch {
    // Handled by the status check below
  }

  if (!response.ok) {
    if (response.status === 403) throw new Error(UNAUTHORISED_MESSAGE);
    throw new Error(
      json.error ?? json.errors?.[0]?.description ?? `Request failed (${response.status})`,
    );
  }

  return json as T;
};

export const loadStatus = async () => {
  try {
    const { bridge } = await requestJson<{ bridge: BridgeSummary | null }>('/status');
    useBridgeStore.setState({ bridge, isInitialised: true });
  } catch (error) {
    useBridgeStore.setState({ isInitialised: true, error: getErrorMessage(error) });
  }
};

export const discoverBridges = async () =>
  (await requestJson<{ bridges: BridgeSummary[] }>('/discover')).bridges;

/** Resolves `linkButtonNotPressed` until someone presses the button on the bridge. */
export const pairBridge = async (host: string): Promise<PairStatus> => {
  const result = await requestJson<{ status: PairStatus; bridge: BridgeSummary | null }>('/pair', {
    method: 'POST',
    body: { host },
  });

  if (result.status === 'paired') {
    useBridgeStore.setState({
      bridge: result.bridge,
      resources: {},
      hasLoadedResources: false,
      error: null,
    });
  }

  return result.status;
};

export const forgetBridge = async () => {
  await requestJson('/forget', { method: 'POST' });
  useBridgeStore.setState({
    bridge: null,
    resources: {},
    hasLoadedResources: false,
    connection: 'connecting',
    error: null,
  });
};

export const loadResources = async () => {
  const { data } = await requestJson<{ data: HueResource[] }>('/clip/resource');
  const resources: Record<string, HueResource> = {};
  for (const resource of data) resources[resource.id] = resource;

  useBridgeStore.setState({ resources, hasLoadedResources: true, error: null });
};

const applyEvents = (events: HueEvent[]) => {
  useBridgeStore.setState((state) => {
    const resources = { ...state.resources };

    for (const event of events) {
      for (const item of event.data) {
        const current = resources[item.id];

        if (event.type === 'delete') delete resources[item.id];
        else if (event.type === 'add') resources[item.id] = item as HueResource;
        else if (event.type === 'update' && current) resources[item.id] = mergeDeep(current, item);
      }
    }

    return { resources };
  });
};

/** Follows the bridge's event stream. Returns a function that stops listening. */
export const listenToEvents = () => {
  const source = new EventSource(`${API}/events`);

  const resync = () => {
    loadResources()
      .then(() => useBridgeStore.setState({ connection: 'live' }))
      .catch((error: unknown) => useBridgeStore.setState({ error: getErrorMessage(error) }));
  };

  source.addEventListener('open', resync);
  source.addEventListener('resync', resync);
  source.addEventListener('bridge-offline', () =>
    useBridgeStore.setState({ connection: 'offline' }),
  );
  // The browser lost this server; EventSource retries on its own and `open` brings it back to live.
  source.addEventListener('error', () => useBridgeStore.setState({ connection: 'offline' }));
  source.addEventListener('message', (event: MessageEvent<string>) => {
    applyEvents(JSON.parse(event.data));
  });

  return () => source.close();
};

interface Outgoing {
  type: ResourceType;
  patch: Record<string, unknown>;
  lastSent: number;
  timer?: ReturnType<typeof setTimeout>;
}

const outbox = new Map<string, Outgoing>();

const flush = (id: string) => {
  const outgoing = outbox.get(id);
  if (!outgoing) return;

  const { type, patch } = outgoing;
  outgoing.timer = undefined;
  outgoing.patch = {};
  outgoing.lastSent = Date.now();

  if (!Object.keys(patch).length) return;

  requestJson(`/clip/resource/${type}/${id}`, { method: 'PUT', body: patch }).catch(
    (error: unknown) => {
      useBridgeStore.setState({ error: getErrorMessage(error) });
      void loadResources().catch(() => undefined);
    },
  );
};

/**
 * Changes a resource on the bridge. The store updates at once (with `localPatch` if given, for
 * fields the bridge would set itself), and the event stream confirms it shortly after.
 */
export const updateResource = <T extends ResourceType>(
  type: T,
  id: string,
  patch: Patch<ResourceOfType<T>> | Record<string, unknown>,
  localPatch: object = patch,
) => {
  useBridgeStore.setState((state) => {
    const current = state.resources[id];
    return current
      ? { resources: { ...state.resources, [id]: mergeDeep(current, localPatch) } }
      : {};
  });

  const outgoing = outbox.get(id) ?? { type, patch: {}, lastSent: 0 };
  // Colour and colour temperature replace each other, so only the latest of the two is sent.
  if ('color' in patch) delete outgoing.patch.color_temperature;
  if ('color_temperature' in patch) delete outgoing.patch.color;
  outgoing.patch = mergeDeep(outgoing.patch, patch);
  outbox.set(id, outgoing);

  if (outgoing.timer) return;

  const wait = outgoing.lastSent + (SEND_INTERVALS[type] ?? 100) - Date.now();
  if (wait <= 0) flush(id);
  else outgoing.timer = setTimeout(() => flush(id), wait);
};

export const recallScene = (id: string) => {
  updateResource('scene', id, { recall: { action: 'active' } }, { status: { active: 'static' } });
};

export const dismissError = () => useBridgeStore.setState({ error: null });
