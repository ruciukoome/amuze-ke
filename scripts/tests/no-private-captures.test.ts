import { describe, expect, test } from 'bun:test';
import { execSync } from 'node:child_process';

// Screenshots of staff screens once sat in tmp/debug and went out with the code.
// Everything stored with the code is downloadable, so captures and exports must never be stored.
const stored = execSync('git ls-files', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  .split('\n')
  .filter(Boolean);

const CAPTURE = /\.(png|jpe?g|webp|gif|heic|pdf|csv|xlsx?|docx?)$/i;
const APP_FOLDERS = /^(public|src)\//;

describe('no private captures stored with the code', () => {
  test('nothing is stored under a tmp or debug folder', () => {
    expect(stored.filter((path) => /(^|\/)(tmp|debug)\//i.test(path))).toEqual([]);
  });

  test('pictures, spreadsheets and documents live only in the app picture folders', () => {
    expect(stored.filter((path) => CAPTURE.test(path) && !APP_FOLDERS.test(path))).toEqual([]);
  });
});
