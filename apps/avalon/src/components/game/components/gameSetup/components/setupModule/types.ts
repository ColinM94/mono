import type { CharacterId } from "types/general.ts";

export interface Props {
  characterId: CharacterId;
  selected: boolean;
  onSelect: (characterId: CharacterId) => void;
}
