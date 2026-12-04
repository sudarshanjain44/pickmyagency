import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

// 1. Copy SQLite database into dist/data/findmyagency.db so Hostinger's publish step includes it
const srcDb = path.join(root, 'data', 'findmyagency.db');
const destDbDir = path.join(root, 'dist', 'data');
if (fs.existsSync(srcDb)) {
  fs.mkdirSync(destDbDir, { recursive: true });
  fs.copyFileSync(srcDb, path.join(destDbDir, 'findmyagency.db'));
}

// 2. Copy vertical JSONs into dist/content/verticals/
const srcVerticals = path.join(root, 'src', 'content', 'verticals');
const destVerticals = path.join(root, 'dist', 'content', 'verticals');
if (fs.existsSync(srcVerticals)) {
  fs.mkdirSync(destVerticals, { recursive: true });
  for (const file of fs.readdirSync(srcVerticals)) {
    if (file.endsWith('.json')) {
      fs.copyFileSync(path.join(srcVerticals, file), path.join(destVerticals, file));
    }
  }
}

console.log('Copied runtime data/ and content/verticals/ into dist/');
