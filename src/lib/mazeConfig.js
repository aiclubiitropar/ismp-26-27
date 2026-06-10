export const MAZE_WIDTH = 21;
export const MAZE_HEIGHT = 21;
export const START_STATE = "0,0";
export const GOAL_STATE = "20,20";

export const MAZE_WALLS = {"2,0":true,"3,0":true,"4,0":true,"5,0":true,"6,0":true,"7,0":true,"8,0":true,"9,0":true,"10,0":true,"11,0":true,"12,0":true,"13,0":true,"14,0":true,"15,0":true,"16,0":true,"17,0":true,"18,0":true,"19,0":true,"20,0":true,"4,1":true,"12,1":true,"18,1":true,"20,1":true,"0,2":true,"1,2":true,"4,2":true,"6,2":true,"7,2":true,"8,2":true,"9,2":true,"10,2":true,"12,2":true,"14,2":true,"16,2":true,"18,2":true,"20,2":true,"0,3":true,"4,3":true,"8,3":true,"12,3":true,"14,3":true,"16,3":true,"18,3":true,"20,3":true,"0,4":true,"4,4":true,"5,4":true,"6,4":true,"8,4":true,"10,4":true,"14,4":true,"16,4":true,"18,4":true,"20,4":true,"0,5":true,"6,5":true,"8,5":true,"10,5":true,"14,5":true,"16,5":true,"18,5":true,"20,5":true,"0,6":true,"1,6":true,"2,6":true,"4,6":true,"8,6":true,"12,6":true,"13,6":true,"14,6":true,"16,6":true,"18,6":true,"20,6":true,"0,7":true,"4,7":true,"8,7":true,"10,7":true,"14,7":true,"18,7":true,"20,7":true,"0,8":true,"2,8":true,"11,8":true,"12,8":true,"20,8":true,"0,9":true,"2,9":true,"6,9":true,"8,9":true,"14,9":true,"16,9":true,"18,9":true,"20,9":true,"0,10":true,"2,10":true,"5,10":true,"6,10":true,"8,10":true,"9,10":true,"11,10":true,"12,10":true,"13,10":true,"14,10":true,"16,10":true,"18,10":true,"20,10":true,"0,11":true,"2,11":true,"10,11":true,"14,11":true,"16,11":true,"20,11":true,"0,12":true,"2,12":true,"4,12":true,"5,12":true,"6,12":true,"8,12":true,"10,12":true,"14,12":true,"17,12":true,"20,12":true,"0,13":true,"4,13":true,"8,13":true,"12,13":true,"14,13":true,"20,13":true,"0,14":true,"1,14":true,"2,14":true,"3,14":true,"4,14":true,"6,14":true,"8,14":true,"9,14":true,"11,14":true,"12,14":true,"14,14":true,"16,14":true,"19,14":true,"20,14":true,"0,15":true,"6,15":true,"12,15":true,"16,15":true,"20,15":true,"0,16":true,"2,16":true,"3,16":true,"4,16":true,"5,16":true,"6,16":true,"8,16":true,"9,16":true,"10,16":true,"12,16":true,"14,16":true,"16,16":true,"17,16":true,"18,16":true,"20,16":true,"0,17":true,"2,17":true,"6,17":true,"8,17":true,"20,17":true,"0,18":true,"2,18":true,"4,18":true,"6,18":true,"7,18":true,"8,18":true,"11,18":true,"12,18":true,"13,18":true,"14,18":true,"15,18":true,"16,18":true,"17,18":true,"18,18":true,"20,18":true,"0,19":true,"4,19":true,"0,20":true,"1,20":true,"2,20":true,"3,20":true,"4,20":true,"5,20":true,"6,20":true,"7,20":true,"8,20":true,"9,20":true,"10,20":true,"11,20":true,"12,20":true,"13,20":true,"14,20":true,"15,20":true,"16,20":true,"17,20":true,"18,20":true};

export const INTERMEDIATE_BONES = [
  "2,1",
  "8,3",
  "4,5",
  "14,7",
  "2,13",
  "12,17",
  "6,19"
];

// Check if state is a wall
export function isWall(x, y) {
  return MAZE_WALLS[`${x},${y}`] === true;
}
