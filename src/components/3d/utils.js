import { MAZE_WIDTH, MAZE_HEIGHT } from '@/lib/mazeConfig';

export function getGridPos(x, y, height = 0) {
  return [x - MAZE_WIDTH / 2 + 0.5, height, y - MAZE_HEIGHT / 2 + 0.5];
}
