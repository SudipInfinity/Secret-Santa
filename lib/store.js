import { promises as fs } from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'secret-santa.json');

// Read the persisted state (null when nothing has been saved yet)
export const readState = async () => {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch {
    return null;
  }
};

// Persist the whole state as JSON
export const writeState = async (state) => {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(state, null, 2));
};

// Remove the persisted state ("Start over")
export const clearState = async () => {
  try {
    await fs.unlink(DATA_FILE);
  } catch {
    // Nothing saved - nothing to clear
  }
};
