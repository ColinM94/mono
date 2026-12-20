import { updateDocument } from '@mono/firebase/firestore';

import { useAppStore } from 'stores/useAppStore/useAppStore.ts';
import { useSessionStore } from 'stores/useSessionStore/useSessionStore.ts';
import type { Player, GameSession } from 'types/gameSession.ts';
import type { User } from 'types/user.ts';

export const updatePlayer = async (userId: string, update: Partial<Player>) => {
  const { sessionId, players } = useSessionStore.getState();
  const { showToast } = useAppStore.getState();

  try {
    await updateDocument<GameSession>({
      id: sessionId,
      collection: 'sessions',
      data: {
        [`players.${userId}`]: {
          ...players[userId],
          ...update,
        },
      },
    });

    if (update.name) {
      await updateDocument<User>({
        id: userId,
        collection: 'users',
        data: {
          name: update.name,
        },
      });
    }
  } catch (error) {
    const err = error as Error;
    showToast(err.message, 'error');
  }
};
