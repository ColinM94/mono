import { classes } from '@mono/shared/utils';
import { Heading } from 'components/heading/heading.tsx';
import { CharacterCard } from 'components/characterCard/characterCard.tsx';
import type { CharacterId } from 'types/general.ts';
import { characters } from 'constants/characters.ts';

import styles from './styles.module.scss';
import type { Props } from './types.ts';

export const SetupCharacters = (props: Props) => {
  const {
    heading,
    characterIds,
    maxActiveCharacters,
    numActiveCharacters,
    allegiance,
    selectedCharacterIds,
    setCharacters,
    className,
  } = props;

  const handleCharacterClick = (characterId: CharacterId) => {
    const character = characters[characterId];
    const isSelected = selectedCharacterIds.includes(characterId);

    if (!character.isOptional) return;

    if (
      character.allegiance === allegiance &&
      numActiveCharacters >= maxActiveCharacters &&
      !isSelected
    ) {
      return;
    }

    setCharacters((prev) => {
      if (!isSelected) return [...prev, character.id];
      return prev.filter((id) => id !== characterId);
    });
  };

  const filteredCharacters = characterIds.filter(
    (characterId) =>
      characters[characterId].allegiance === allegiance && !characters[characterId].disabled,
  );

  return (
    <div className={classes(styles.container, className)}>
      <Heading
        headingTitle={heading}
        // headingSubtitle={`Select the characters for ${allegiance === "good" ? "Good" : "Evil"}`}
        rightText={`${numActiveCharacters}/${maxActiveCharacters}`}
      />

      <div className={styles.characters}>
        {filteredCharacters.map((characterId) => (
          <CharacterCard
            character={characters[characterId]}
            onClick={handleCharacterClick}
            showName
            isActive={selectedCharacterIds.includes(characterId)}
            key={characterId}
            orientation="portrait"
            showInfoButton
            className={styles.character}
          />
        ))}
      </div>
    </div>
  );
};
