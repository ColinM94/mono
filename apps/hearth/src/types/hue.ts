/** Hue CLIP v2 resources, as far as this app uses them. The bridge sends more fields than these. */

export interface ResourceIdentifier {
  rid: string;
  rtype: string;
}

export interface Xy {
  x: number;
  y: number;
}

interface BaseResource {
  id: string;
  type: string;
  owner?: ResourceIdentifier;
}

export interface Light extends BaseResource {
  type: 'light';
  owner: ResourceIdentifier;
  metadata: { name: string; archetype: string };
  on: { on: boolean };
  dimming?: { brightness: number; min_dim_level?: number };
  color_temperature?: {
    mirek: number | null;
    mirek_valid: boolean;
    mirek_schema: { mirek_minimum: number; mirek_maximum: number };
  };
  color?: { xy: Xy; gamut_type?: string };
}

export interface GroupedLight extends BaseResource {
  type: 'grouped_light';
  owner: ResourceIdentifier;
  on?: { on: boolean };
  dimming?: { brightness: number };
}

/** A room holds devices; a zone holds lights; bridge_home holds rooms and loose devices. */
export interface Group extends BaseResource {
  type: 'room' | 'zone' | 'bridge_home';
  metadata?: { name: string; archetype: string };
  children: ResourceIdentifier[];
  services: ResourceIdentifier[];
}

export interface SceneColor {
  color?: { xy: Xy };
  color_temperature?: { mirek: number };
}

export interface Scene extends BaseResource {
  type: 'scene';
  metadata: { name: string };
  group: ResourceIdentifier;
  actions: { target: ResourceIdentifier; action: SceneColor & { on?: { on: boolean } } }[];
  palette?: { color: SceneColor[]; color_temperature: SceneColor[] };
  status?: { active: 'inactive' | 'static' | 'dynamic_palette' };
}

export interface Device extends BaseResource {
  type: 'device';
  metadata: { name: string; archetype: string };
  product_data: { product_name: string; model_id: string; manufacturer_name: string };
  services: ResourceIdentifier[];
}

export interface ZigbeeConnectivity extends BaseResource {
  type: 'zigbee_connectivity';
  status: 'connected' | 'disconnected' | 'connectivity_issue' | 'unidirectional_incoming';
}

export interface Motion extends BaseResource {
  type: 'motion';
  enabled: boolean;
  motion: {
    motion?: boolean;
    motion_valid?: boolean;
    motion_report?: { changed: string; motion: boolean };
  };
}

export interface Temperature extends BaseResource {
  type: 'temperature';
  enabled: boolean;
  temperature: {
    temperature?: number;
    temperature_valid?: boolean;
    temperature_report?: { changed: string; temperature: number };
  };
}

export interface LightLevel extends BaseResource {
  type: 'light_level';
  enabled: boolean;
  light: {
    light_level?: number;
    light_level_valid?: boolean;
    light_level_report?: { changed: string; light_level: number };
  };
}

export interface DevicePower extends BaseResource {
  type: 'device_power';
  power_state: { battery_state?: 'normal' | 'low' | 'critical'; battery_level?: number };
}

export interface Button extends BaseResource {
  type: 'button';
  button?: { last_event?: string; button_report?: { updated: string; event: string } };
}

/**
 * An automation, such as what a switch does when pressed (set up in the Hue app). Its
 * configuration differs per script, but refers to devices, rooms and scenes as `{ rid, rtype }`.
 */
export interface BehaviorInstance extends BaseResource {
  type: 'behavior_instance';
  enabled: boolean;
  metadata?: { name: string };
  configuration: unknown;
}

export interface OtherResource extends BaseResource {
  type: 'bridge' | 'entertainment' | 'geofence_client' | 'homekit';
}

export type HueResource =
  | Light
  | GroupedLight
  | Group
  | Scene
  | Device
  | ZigbeeConnectivity
  | Motion
  | Temperature
  | LightLevel
  | DevicePower
  | Button
  | BehaviorInstance
  | OtherResource;

export type ResourceType = HueResource['type'];

type WithType<R, T> = R extends { type: infer U } ? (T extends U ? R : never) : never;

/** The resource interface for a type, e.g. `Group` for `'room'`. */
export type ResourceOfType<T extends ResourceType> = WithType<HueResource, T>;

/** One message from the bridge's event stream. `data` holds partial resources. */
export interface HueEvent {
  type: 'update' | 'add' | 'delete' | 'error';
  data: (Partial<HueResource> & { id: string; type: string })[];
}

/** Recursive partial, for PUT bodies and optimistic updates. */
export type Patch<T> = { [K in keyof T]?: T[K] extends object ? Patch<T[K]> : T[K] };
