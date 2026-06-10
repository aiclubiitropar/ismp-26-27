import fs from 'fs';
import path from 'path';

// Store the JSON in the project root
const DB_PATH = path.join(process.cwd(), 'db.json');

const INITIAL_STATE = {
  phase: 'LOBBY', // LOBBY, TRAINING, RACING, RESULTS
  players: [], // { id, name, color, config, qTable, ready, overallScore }
  seed: 12345,
  round: 1,
  roundResults: {}
};

export function readDB() {
  if (!fs.existsSync(DB_PATH)) {
    writeDB(INITIAL_STATE);
    return INITIAL_STATE;
  }
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    return INITIAL_STATE;
  }
}

export function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}
