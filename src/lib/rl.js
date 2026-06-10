export class QLearningAgent {
  constructor(actions, config = {}, randomFn = Math.random) {
    this.qTable = config.qTable || {};
    this.actions = actions;
    this.alpha = config.alpha || 0.1;
    this.gamma = config.gamma || 0.9;
    this.epsilon = config.epsilon || 0.1;
    this.frozen = config.frozen || false;
    this.random = randomFn;
  }

  getQValue(state, action) {
    if (!this.qTable[state]) this.qTable[state] = {};
    if (this.qTable[state][action] === undefined) this.qTable[state][action] = 0;
    return this.qTable[state][action];
  }

  chooseAction(state) {
    if (!this.frozen && this.random() < this.epsilon) {
      return this.actions[Math.floor(this.random() * this.actions.length)];
    }

    let bestAction = this.actions[0];
    let maxQ = this.getQValue(state, bestAction);

    for (let i = 1; i < this.actions.length; i++) {
      let q = this.getQValue(state, this.actions[i]);
      if (q > maxQ) {
        maxQ = q;
        bestAction = this.actions[i];
      } else if (q === maxQ && this.random() > 0.5) {
        bestAction = this.actions[i];
      }
    }

    return bestAction;
  }

  learn(state, action, reward, nextState) {
    let oldQ = this.getQValue(state, action);
    let maxNextQ = -Infinity;
    
    // Find the max Q-value for the next state
    for (let nextAction of this.actions) {
      let q = this.getQValue(nextState, nextAction);
      if (q > maxNextQ) {
        maxNextQ = q;
      }
    }
    
    // Q-learning formula
    let newQ = oldQ + this.alpha * (reward + this.gamma * maxNextQ - oldQ);
    this.qTable[state][action] = newQ;
  }
  
  // Method to freeze learning (used when timer ends)
  freeze() {
    this.epsilon = 0; // Stop exploring
    this.alpha = 0;   // Stop learning
    this.frozen = true;
  }
}

export const MAZE_ACTIONS = ['UP', 'DOWN', 'LEFT', 'RIGHT'];

// Helper to simulate a move in a grid maze
export function simulateMove(stateStr, action, maze) {
  let [x, y] = stateStr.split(',').map(Number);
  
  if (action === 'UP') y -= 1;
  if (action === 'DOWN') y += 1;
  if (action === 'LEFT') x -= 1;
  if (action === 'RIGHT') x += 1;
  
  // Boundary check
  if (x < 0) x = 0;
  if (x >= maze.width) x = maze.width - 1;
  if (y < 0) y = 0;
  if (y >= maze.height) y = maze.height - 1;
  
  // Wall check
  let nextStateStr = `${x},${y}`;
  if (maze.walls && maze.walls[nextStateStr]) {
    return stateStr; // Revert if wall
  }
  
  return nextStateStr;
}

export function getManhattanDistance(stateStr, goalStr) {
  const [sx, sy] = stateStr.split(',').map(Number);
  const [gx, gy] = goalStr.split(',').map(Number);
  return Math.abs(sx - gx) + Math.abs(sy - gy);
}

export function SeededRandom(seed) {
  return function() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
