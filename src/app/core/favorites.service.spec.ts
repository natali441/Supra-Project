import { beforeEach, describe, expect, it } from 'vitest';
import { FavoritesService } from './favorites.service';

describe('FavoritesService', () => {
  beforeEach(() => localStorage.clear());

  it('adds unique IDs and keeps the count in sync', () => {
    const favorites = new FavoritesService();
    favorites.add('52771');
    favorites.add('52771');
    favorites.add('invalid');
    favorites.add('52814');
    expect(favorites.ids()).toEqual(['52814', '52771']);
    expect(favorites.count()).toBe(2);
  });

  it('toggles and removes saved IDs', () => {
    const favorites = new FavoritesService();
    favorites.toggle('52771');
    expect(favorites.has('52771')).toBe(true);
    favorites.toggle('52771');
    expect(favorites.has('52771')).toBe(false);
    favorites.add('52814');
    favorites.remove('52814');
    expect(favorites.count()).toBe(0);
  });

  it('restores favorites from storage and persists clearing', () => {
    const favorites = new FavoritesService();
    favorites.add('52771');
    const restored = new FavoritesService();
    expect(restored.has('52771')).toBe(true);
    restored.clear();
    expect(new FavoritesService().ids()).toEqual([]);
  });

  it('ignores malformed storage and filters invalid or duplicate entries', () => {
    localStorage.setItem('favorites', '{');
    expect(new FavoritesService().ids()).toEqual([]);
    localStorage.setItem('favorites', '["52771", 52814, "52771", "invalid"]');
    expect(new FavoritesService().ids()).toEqual(['52771']);
  });
});
