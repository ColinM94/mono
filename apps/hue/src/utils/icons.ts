import {
  ArmchairIcon,
  BabyIcon,
  BarbellIcon,
  BathtubIcon,
  BedIcon,
  BooksIcon,
  CarIcon,
  CookingPotIcon,
  CouchIcon,
  DeskIcon,
  DoorIcon,
  DoorOpenIcon,
  ForkKnifeIcon,
  GarageIcon,
  HouseIcon,
  HouseLineIcon,
  type Icon,
  LampIcon,
  LightbulbIcon,
  PlantIcon,
  PlugIcon,
  StairsIcon,
  TelevisionIcon,
  TreeIcon,
} from '@phosphor-icons/react';

/** Room and zone archetypes from the Hue app. */
const GROUP_ICONS: Record<string, Icon> = {
  living_room: CouchIcon,
  lounge: ArmchairIcon,
  tv: TelevisionIcon,
  kitchen: CookingPotIcon,
  dining: ForkKnifeIcon,
  bedroom: BedIcon,
  guest_room: BedIcon,
  kids_bedroom: BabyIcon,
  nursery: BabyIcon,
  bathroom: BathtubIcon,
  office: DeskIcon,
  reading: BooksIcon,
  gym: BarbellIcon,
  hallway: DoorIcon,
  front_door: DoorOpenIcon,
  staircase: StairsIcon,
  upstairs: StairsIcon,
  downstairs: StairsIcon,
  top_floor: StairsIcon,
  garage: GarageIcon,
  carport: CarIcon,
  driveway: CarIcon,
  garden: TreeIcon,
  terrace: PlantIcon,
  balcony: PlantIcon,
  home: HouseIcon,
};

export const getGroupIcon = (archetype: string | undefined) =>
  GROUP_ICONS[archetype ?? ''] ?? HouseLineIcon;

export const getLightIcon = (archetype: string | undefined) => {
  if (archetype === 'plug') return PlugIcon;
  if (archetype?.includes('lamp') || archetype?.includes('lantern')) return LampIcon;
  return LightbulbIcon;
};
