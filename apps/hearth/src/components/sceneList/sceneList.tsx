import { classes } from '@mono/shared/utils';

import { recallScene } from 'services/bridge.ts';
import { type Scene } from 'types/hue.ts';
import { toGradient } from 'utils/color.ts';
import { getSceneColors } from 'utils/resources.ts';

import styles from './styles.module.css';

interface Props {
  scenes: Scene[];
  /** Wrap onto more lines instead of scrolling sideways. */
  isWrapped?: boolean;
}

export const SceneList = (props: Props) => {
  const { scenes, isWrapped } = props;

  if (!scenes.length) return null;

  return (
    <div className={classes(styles.list, isWrapped && styles.wrapped)}>
      {scenes.map((scene) => {
        const isActive = scene.status?.active && scene.status.active !== 'inactive';

        return (
          <button
            key={scene.id}
            type="button"
            aria-pressed={Boolean(isActive)}
            onClick={() => recallScene(scene.id)}
            className={classes(styles.scene, isActive && styles.active)}
          >
            <span
              style={{ background: toGradient(getSceneColors(scene)) }}
              className={styles.swatch}
            />
            <span className={styles.name}>{scene.metadata.name}</span>
          </button>
        );
      })}
    </div>
  );
};
