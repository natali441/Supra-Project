import { Injectable, computed, signal } from '@angular/core';
import { isMealId } from './meal';

const STORAGE_KEY = 'favorites';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly saved = signal<readonly string[]>(this.read());
  readonly ids = this.saved.asReadonly();
  readonly count = computed(() => this.saved().length);

  has(id: string): boolean {
    return this.saved().includes(id);
  }

  add(id: string): void {
    if (isMealId(id) && !this.has(id)) this.save([id, ...this.saved()]);
  }

  remove(id: string): void {
    if (this.has(id)) this.save(this.saved().filter((savedId) => savedId !== id));
  }

  toggle(id: string): void {
    if (this.has(id)) this.remove(id);
    else this.add(id);
  }

  clear(): void {
    this.save([]);
  }

  private read(): string[] {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      if (!Array.isArray(stored)) return [];
      const ids = stored.filter((id): id is string => typeof id === 'string' && isMealId(id));
      return [...new Set(ids)];
    } catch {
      return [];
    }
  }

  private save(ids: string[]): void {
    this.saved.set(ids);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Keep favorites available for this session if storage is blocked.
    }
  }
}
