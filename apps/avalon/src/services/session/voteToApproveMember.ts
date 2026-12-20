import { updateDocument } from '@mono/firebase/firestore';

import { useSessionStore } from 'stores/useSessionStore/useSessionStore.ts';
import type { GameSession } from 'types/gameSession.ts';

interface Props {
  playerId: string;
  voteValue: boolean;
}

export const voteToApproveMember = async ({ playerId, voteValue }: Props) => {
  const { sessionId, activeQuest, activeMemberSelectVoteIndex } = useSessionStore.getState();

  await updateDocument<GameSession>({
    id: sessionId,
    collection: 'sessions',
    data: {
      [`quests.${activeQuest.index}.memberSelectVotes.${activeMemberSelectVoteIndex}.${playerId}`]:
        voteValue,
    },
  });
};
