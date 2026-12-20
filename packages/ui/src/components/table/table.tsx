import { classes } from '@mono/shared/utils';
import type { IconName } from '../icon/types.ts';
import styles from './styles.module.css';
import { Icon } from '../icon/icon.tsx';
import { Button } from '../button/button.tsx';
import React from 'react';

interface ColumnBase {
  key: string;
  heading: string;
  icon?: IconName;
}

interface TextColumn<T> extends ColumnBase {
  type: 'text';
  data: (row: T) => {
    value: string;
  };
}

interface NumberColumn<T> extends ColumnBase {
  type: 'number';
  data: (row: T) => {
    value: number;
  };
}

type Column<T> = TextColumn<T> | NumberColumn<T>;

interface Props<T extends { id: string }> {
  data: T[];
  columns: Column<T>[];
}

export const Table = <T extends { id: string }>(props: Props<T>) => {
  const { data, columns } = props;

  const [columnWidths, setColumnWidths] = React.useState<Record<string, number>>(() =>
    Object.fromEntries(columns.map((column) => [column.key, 200])),
  );

  const handleResize = (event: React.PointerEvent, columnKey: string) => {
    event.preventDefault();

    const startX = event.clientX;
    const startWidth = columnWidths[columnKey] ?? 200;

    const handlePointerMove = (event: PointerEvent) => {
      const delta = event.clientX - startX;
      const newWidth = Math.max(100, startWidth + delta);

      setColumnWidths((current) => ({
        ...current,
        [columnKey]: newWidth,
      }));
    };

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  return (
    <div className={styles.container}>
      <div className={styles.controlsRow}>
        <div className={styles.tabs}>
          <Button label="People" size="small" />
          <Button label="Games" surface={2} size="small" />
          <Button label="Portals" size="small" />
        </div>

        <div className={styles.controls}>
          <Button icon="PlusIcon" size="medium" />
        </div>
      </div>

      <div className={styles.columns}>
        {columns.map((column) => {
          const width = columnWidths[column.key] ?? 200;

          return (
            <div
              key={column.key}
              className={styles.column}
              style={{
                '--column-width': `${width}px`,
              }}
            >
              <div className={styles.headerCell}>
                {column.icon && <Icon name={column.icon} className={styles.icon} />}

                <div className={styles.heading}>{column.heading}</div>

                <Button
                  icon="SortAscendingIcon"
                  variant="secondary"
                  surface={1}
                  size="small"
                  className={styles.sortIcon}
                />
              </div>

              {data.map((dataItem) => (
                <div
                  key={dataItem.id}
                  className={classes(styles.cell, styles[`cell-${column.type}`])}
                >
                  {column.data(dataItem).value}
                </div>
              ))}

              <div
                className={styles.resizeHandle}
                onPointerDown={(event) => handleResize(event, column.key)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
