import { describe, expect, it } from 'vitest';
import { fileNameFrom } from '../src/ui/fileName';

describe('fileNameFrom', () => {
  it('keeps the title as typed', () => {
    expect(fileNameFrom('Introduction & Friends')).toBe('Introduction & Friends');
  });
  it('keeps titles in other scripts', () => {
    for (const t of ['مقدمة وأصدقاء', '自己紹介と友達', 'แนะนำตัว', 'परिचय और दोस्त']) expect(fileNameFrom(t)).toBe(t.normalize('NFC'));
  });
  it('changes only what file systems refuse', () => {
    expect(fileNameFrom('  Unit 1/2: Who are you? ')).toBe('Unit 1-2- Who are you');
    expect(fileNameFrom('..hidden\u202E\n name...')).toBe('hidden name');
  });
  it('falls back when nothing is left', () => {
    expect(fileNameFrom(' ?? ')).toBe('worksheet');
    expect(fileNameFrom('', 'collection')).toBe('collection');
  });
  it('shortens long titles without splitting a character', () => {
    const name = fileNameFrom('あ'.repeat(300));
    expect(name).toBe('あ'.repeat(60));
  });
});
