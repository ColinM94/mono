import { classes } from '@mono/shared/utils';

import { Heading } from 'components/heading/heading.tsx';

import styles from './styles.module.scss';
import type { Props } from './types.ts';

export const SetupOptions = (props: Props) => {
  const { session, updateSession } = props;

  return (
    <>
      {/* <InputCheckbox
        value={session.isMyPlayerHostPlaying}
        setValue={(value) => updateSession({ isMyPlayerHostPlaying: value })}
        heading="Is this device playing?"
        headingSubtitle={
          session.isMyPlayerHostPlaying
            ? "This device will be used by a player e.g. Phone."
            : "This device will not be used by a player e.g. TV."
        }
      /> */}

      <div className={styles.numPlayersInput}>
        <Heading
          headingTitle="Players"
          // headingSubtitle="The number of people who will be playing"
        />

        <div className={styles.numPlayersOptions}>
          {[5, 6, 7, 8, 9, 10].map((num) => (
            <div
              onClick={() => updateSession({ numPlayers: num })}
              key={num}
              className={classes(
                styles.numPlayersOption,
                session.numPlayers === num && styles.numPlayersOptionActive,
              )}
            >
              {num}
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
