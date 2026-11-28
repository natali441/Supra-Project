import { Component, computed, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { BehaviorSubject, catchError, combineLatest, forkJoin, map, of, switchMap } from 'rxjs';
import { FavoritesService } from '../../core/favorites.service';
import { loadState } from '../../core/load-state';
import { Meal, mealMeta } from '../../core/meal';
import { MealService } from '../../core/meal.service';
import { Icon } from '../../shared/icon';
import { Photo } from '../../shared/photo';
import { StatusMessage } from '../../shared/status-message';

interface SavedRecipe {
  id: string;
  meal: Meal | null;
  failed: boolean;
}

@Component({
  imports: [RouterLink, Icon, Photo, StatusMessage],
  templateUrl: './favorites.html',
  styleUrl: './favorites.css',
})
export class Favorites {
  protected readonly favorites = inject(FavoritesService);
  private readonly meals = inject(MealService);
  protected readonly refresh = new BehaviorSubject<void>(undefined);
  protected readonly mealMeta = mealMeta;

  protected readonly recipes = toSignal(combineLatest([toObservable(this.favorites.ids), this.refresh]).pipe(
    switchMap(([ids]) => loadState(ids.length ? forkJoin(ids.map((id) => this.lookup(id))) : of([]))),
  ), { initialValue: { status: 'loading' } });

  protected readonly hadErrors = computed(() => {
    const state = this.recipes();
    return state.status === 'ready' && state.data.some((entry) => entry.failed);
  });

  protected clear(): void {
    if (window.confirm('წავშალოთ ყველა შენახული რეცეპტი?')) this.favorites.clear();
  }

  private lookup(id: string) {
    return this.meals.getMeal(id).pipe(
      map((meal): SavedRecipe => ({ id, meal, failed: false })),
      catchError(() => of({ id, meal: null, failed: true } satisfies SavedRecipe)),
    );
  }
}
