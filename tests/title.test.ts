import { describe, expect, it } from 'vitest';
import { titleForCollection, titleForOtherText } from '../src/ui/title';

describe('worksheet title from a collection', () => {
  it('is the collection name when the collection replaces the text, whatever the last title was', () => {
    expect(titleForCollection('', 'Japanese Script - Daily routine', false)).toBe('Japanese Script - Daily routine');
    expect(titleForCollection('Hindi Script - Weekends & Hobbies', 'Japanese Script - Daily routine', false)).toBe('Japanese Script - Daily routine');
  });
  it('keeps the current title when the collection is added to the text', () => {
    expect(titleForCollection('Unit 1', 'Food', true)).toBe('Unit 1');
  });
  it('fills an empty title when the collection is added to the text', () => {
    expect(titleForCollection('  ', 'Food', true)).toBe('Food');
  });
  it('drops a collection name once other text replaces the collection, but keeps a typed title', () => {
    expect(titleForOtherText('Food', ['Food', 'Travel'])).toBe('');
    expect(titleForOtherText('Homework for Friday', ['Food', 'Travel'])).toBe('Homework for Friday');
  });
});
