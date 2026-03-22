import { useGameContext } from '../context/GameContext';

export function useGameManager() {
  return useGameContext();
}
