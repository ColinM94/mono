import { classes } from '@mono/shared/utils';

import { PlayerCard } from 'components/playerCard/playerCard.tsx';
import { useSessionStore } from 'stores/useSessionStore/useSessionStore.ts';
import { Divider } from 'components/divider/divider.tsx';

import type { Props } from './types.ts';
import styles from './styles.module.scss';

export const Players = (props: Props) => {
  const {
    showDivider,
    showEmptySlots,
    showOnlyPlayersOnActiveQuest,
    showIsReady,
    width,
    playerIds,
    className,
  } = props;

  const { playersArray, players, activeQuest } = useSessionStore();

  const renderPlayers = () => {
    const items: React.ReactNode[] = [];

    if (playerIds) {
      playerIds.forEach((playerId) => {
        items.push(
          <PlayerCard
            key={playerId}
            player={players[playerId]}
            showName
            width={width}
            showIsReady={showIsReady}
            className={styles.player}
          />,
        );
      });

      return items;
    }

    if (showOnlyPlayersOnActiveQuest) {
      activeQuest.players.forEach((playerId) => {
        const player = players[playerId];

        items.push(
          <PlayerCard
            key={playerId}
            player={player}
            showName
            width={width}
            showIsReady={showIsReady}
            className={styles.player}
          />,
        );
      });

      return items;
    }

    for (let i = 0; i < 10; i++) {
      const tempPlayer = playersArray?.[i];

      if (showEmptySlots && !tempPlayer) {
        items.push(
          <PlayerCard
            key={i}
            connected={false}
            width={width}
            showIsReady={showIsReady}
            className={styles.player}
          />,
        );

        continue;
      }

      if (!tempPlayer) return items;

      items.push(
        <PlayerCard
          key={tempPlayer.id}
          player={tempPlayer}
          showName
          showLeaderIcon
          width={width}
          showIsReady={showIsReady}
          className={styles.player}
        />,
      );
    }

    return items;
  };

  return (
    <>
      <div className={classes(styles.container, className)}>
        {showDivider && <Divider label="Players" />}
        {renderPlayers()}
      </div>
    </>
  );
};
