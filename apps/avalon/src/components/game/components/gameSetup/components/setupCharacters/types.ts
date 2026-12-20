import type { ClassName } from '@mono/shared/types';
import type { CharacterId } from 'types/general.ts';

export interface Props {
  heading: string;
  characterIds: CharacterId[];
  selectedCharacterIds: string[];
  maxActiveCharacters: number;
  numActiveCharacters: number;
  allegiance: 'evil' | 'good';
  setCharacters: React.Dispatch<React.SetStateAction<CharacterId[]>>;
  className?: ClassName;
}
