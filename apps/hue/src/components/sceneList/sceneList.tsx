import { classes } from '@mono/shared/utils';

import { recallScene } from 'services/bridge.ts';
import { type Scene } from 'types/hue.ts';
import { toGradient } from 'utils/color.ts';
import { getSceneColors } from 'utils/resources.ts';

import styles from './styles.module.css';

interface Props {
  scenes: Scene[];
}

export const SceneList = (props: Props) => {
  const { scenes } = props;

  if (!scenes.length) return null;

  return (
    <div className={styles.list}>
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
