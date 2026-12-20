import type { GameSession, Player } from "./gameSession.ts";

export type GameState = {
  session: GameSession;
  players: Player[];
  myPlayer: Player;
  isMyPlayerHost: boolean;
  isAllReady: boolean;
  updateSession: (update: Partial<GameSession>) => void;
};
