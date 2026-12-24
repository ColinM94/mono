import {
  type Device,
  type Group,
  type GroupedLight,
  type HueResource,
  type Light,
  type ResourceIdentifier,
  type ResourceOfType,
  type ResourceType,
  type Scene,
  type ZigbeeConnectivity,
} from 'types/hue.ts';
import { getSceneColorRgb, type Rgb } from 'utils/color.ts';

type Resources = Record<string, HueResource>;

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, undefined, { numeric: true });

export const getResourcesOfType = <T extends ResourceType>(resources: Resources, type: T) =>
  Object.values(resources).filter(
    (resource): resource is ResourceOfType<T> => resource.type === type,
  );

export const getGroups = (resources: Resources, type: 'room' | 'zone') =>
  getResourcesOfType(resources, type).toSorted((a, b) =>
    byName({ name: a.metadata?.name ?? '' }, { name: b.metadata?.name ?? '' }),
  );

export const getHome = (resources: Resources) => getResourcesOfType(resources, 'bridge_home')[0];

const getService = (resources: Resources, owner: Group | Device | undefined, rtype: string) => {
  const service = owner?.services.find((item) => item.rtype === rtype);
  return service ? resources[service.rid] : undefined;
};

export const getGroupedLight = (resources: Resources, group: Group | undefined) =>
  getService(resources, group, 'grouped_light') as GroupedLight | undefined;

export const getDevice = (resources: Resources, light: Light) =>
  resources[light.owner.rid] as Device | undefined;

/** Lights of a room (its devices' lights) or a zone (lights directly), sorted by name. */
export const getGroupLights = (resources: Resources, group: Group) => {
  const lights: Light[] = [];

  for (const child of group.children) {
    const resource = resources[child.rid];
    if (resource?.type === 'light') lights.push(resource);
    if (resource?.type === 'device') {
      for (const service of resource.services) {
        const light = resources[service.rid];
        if (light?.type === 'light') lights.push(light);
      }
    }
  }

  return lights.toSorted((a, b) => byName(a.metadata, b.metadata));
};

/** Lights whose device is in no room. */
export const getLightsWithoutRoom = (resources: Resources) => {
  const devicesInRooms = new Set(
    getResourcesOfType(resources, 'room').flatMap((room) =>
      room.children.map((child) => child.rid),
    ),
  );

  return getResourcesOfType(resources, 'light')
    .filter((light) => !devicesInRooms.has(light.owner.rid))
    .toSorted((a, b) => byName(a.metadata, b.metadata));
};

export const isReachable = (resources: Resources, light: Light) => {
  const connectivity = getService(resources, getDevice(resources, light), 'zigbee_connectivity') as
    | ZigbeeConnectivity
    | undefined;
  return !connectivity || connectivity.status === 'connected';
};

export const getGroupScenes = (resources: Resources, group: Group) =>
  getResourcesOfType(resources, 'scene')
    .filter((scene) => scene.group.rid === group.id)
    .toSorted((a, b) => byName(a.metadata, b.metadata));

/** Up to four distinct colours a scene sets, for its swatch. */
export const getSceneColors = (scene: Scene): Rgb[] => {
  const sources = scene.palette?.color.length
    ? scene.palette.color
    : scene.actions.map((item) => item.action);

  const colors: Rgb[] = [];
  const seen = new Set<string>();

  for (const source of sources) {
    const rgb = getSceneColorRgb(source);
    const key = rgb?.map((value) => Math.round(value * 12)).join();
    if (!rgb || !key || seen.has(key)) continue;
    seen.add(key);
    colors.push(rgb);
    if (colors.length === 4) break;
  }

  return colors;
};

const ACCESSORY_SERVICES = new Set([
  'motion',
  'temperature',
  'light_level',
  'button',
  'device_power',
]);

/** Devices that are not lights but report something, such as motion sensors and switches. */
export const getAccessories = (resources: Resources) =>
  getResourcesOfType(resources, 'device')
    .filter((device) => {
      const types = device.services.map((service) => service.rtype);
      return !types.includes('light') && types.some((type) => ACCESSORY_SERVICES.has(type));
    })
    .toSorted((a, b) => byName(a.metadata, b.metadata));

export const getDeviceService = <T extends ResourceType>(
  resources: Resources,
  device: Device,
  type: T,
) => getService(resources, device, type) as ResourceOfType<T> | undefined;

const collectIdentifiers = (value: unknown, found: ResourceIdentifier[] = []) => {
  if (Array.isArray(value)) {
    for (const item of value) collectIdentifiers(item, found);
  } else if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    if (typeof record.rid === 'string' && typeof record.rtype === 'string') {
      found.push({ rid: record.rid, rtype: record.rtype });
    } else {
      for (const item of Object.values(record)) collectIdentifiers(item, found);
    }
  }
  return found;
};

/** Names of the rooms, zones and lights a switch acts on, and the scenes it recalls. */
export const getDeviceTargets = (resources: Resources, device: Device) => {
  const places = new Set<string>();
  const scenes = new Set<string>();

  for (const behavior of getResourcesOfType(resources, 'behavior_instance')) {
    if (!behavior.enabled) continue;

    const identifiers = collectIdentifiers(behavior.configuration);
    if (!identifiers.some((identifier) => identifier.rid === device.id)) continue;

    for (const { rid } of identifiers) {
      const target = resources[rid];
      if (target?.type === 'bridge_home') places.add('Whole home');
      else if (target?.type === 'room' || target?.type === 'zone') {
        places.add(target.metadata?.name ?? target.type);
      } else if (target?.type === 'light') places.add(target.metadata.name);
      else if (target?.type === 'scene') scenes.add(target.metadata.name);
    }
  }

  return { places: [...places], scenes: [...scenes] };
};

export const getGroupPath = (group: Group) =>
  `/${group.type === 'zone' ? 'zones' : 'rooms'}/${group.id}`;

/** Switches and sensors whose setup (from the Hue app) acts on this room or zone. */
export const getGroupAccessories = (resources: Resources, group: Group) => {
  const deviceIds = new Set<string>();

  for (const behavior of getResourcesOfType(resources, 'behavior_instance')) {
    if (!behavior.enabled) continue;

    const identifiers = collectIdentifiers(behavior.configuration);
    if (!identifiers.some((identifier) => identifier.rid === group.id)) continue;

    for (const { rid, rtype } of identifiers) {
      if (rtype === 'device') deviceIds.add(rid);
    }
  }

  return getAccessories(resources).filter((device) => deviceIds.has(device.id));
};
