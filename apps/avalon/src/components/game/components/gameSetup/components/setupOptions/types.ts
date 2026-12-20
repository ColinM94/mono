import type { GameSession } from "types/gameSession.ts"

export interface Props {
  session: GameSession
  updateSession: (update: Partial<GameSession>) => void
}
