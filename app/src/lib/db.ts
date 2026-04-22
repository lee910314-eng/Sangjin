import fs from 'fs';
import path from 'path';
import os from 'os';

// Vercel: filesystem is read-only except /tmp. Use /tmp in production.
const DATA_DIR =
  process.env.NODE_ENV === 'production'
    ? path.join(os.tmpdir(), 'course-agent-data')
    : path.join(process.cwd(), 'data');

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function getFilePath(collection: string): string {
  return path.join(DATA_DIR, `${collection}.json`);
}

function readCollection<T>(collection: string): T[] {
  ensureDir();
  const filePath = getFilePath(collection);
  if (!fs.existsSync(filePath)) {
    // In production, seed from bundled data/ directory if available
    if (process.env.NODE_ENV === 'production') {
      const seedPath = path.join(process.cwd(), 'data', `${collection}.json`);
      if (fs.existsSync(seedPath)) {
        try {
          const seed = JSON.parse(fs.readFileSync(seedPath, 'utf-8')) as T[];
          writeCollection(collection, seed);
          return seed;
        } catch {
          return [];
        }
      }
    }
    return [];
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T[];
  } catch {
    return [];
  }
}

function writeCollection<T>(collection: string, data: T[]): void {
  ensureDir();
  fs.writeFileSync(getFilePath(collection), JSON.stringify(data, null, 2), 'utf-8');
}

export function findAll<T>(collection: string): T[] {
  return readCollection<T>(collection);
}

export function findById<T extends { id: string }>(collection: string, id: string): T | null {
  return readCollection<T>(collection).find((item) => item.id === id) ?? null;
}

export function insert<T extends { id: string }>(collection: string, item: T): T {
  const items = readCollection<T>(collection);
  items.push(item);
  writeCollection(collection, items);
  return item;
}

export function update<T extends { id: string }>(
  collection: string,
  id: string,
  patch: Partial<T>
): T | null {
  const items = readCollection<T>(collection);
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;
  items[index] = { ...items[index], ...patch };
  writeCollection(collection, items);
  return items[index];
}

export function remove(collection: string, id: string): boolean {
  const items = readCollection<{ id: string }>(collection);
  const filtered = items.filter((item) => item.id !== id);
  if (filtered.length === items.length) return false;
  writeCollection(collection, filtered);
  return true;
}
