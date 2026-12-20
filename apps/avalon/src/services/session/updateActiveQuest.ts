import { updateDocument } from '@mono/firebase/firestore';
import { useSessionStore } from 'stores/useSessionStore/useSessionStore.ts';
import type { Quest } from 'types/gameSession.ts';

export const updateActiveQuest = async (update: Partial<Quest>) => {
  const { sessionId, activeQuest, quests } = useSessionStore.getState();

  const success = await updateDocument<Quest>({
    collection: 'sessions',
    id: sessionId,
    data: {
      [`quests.${activeQuest.index}`]: {
        ...quests[activeQuest.index],
        ...update,
      },
    },
  });

  if (!success) throw new Error(`Unable to update quest ${activeQuest.index}`);
};
