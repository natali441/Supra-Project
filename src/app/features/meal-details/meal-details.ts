import { AsyncPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BehaviorSubject, combineLatest, map, of, switchMap } from 'rxjs';
import { FavoritesService } from '../../core/favorites.service';
import { loadState } from '../../core/load-state';
import { Ingredient, Meal, MealSummary } from '../../core/meal';
import { MealService } from '../../core/meal.service';
import { Icon } from '../../shared/icon';
import { MealCard } from '../../shared/meal-card';
import { Photo } from '../../shared/photo';
import { StatusMessage } from '../../shared/status-message';
import { ResolvedMeal } from './meal.resolver';

function ingredientsFor(meal: Meal): Ingredient[] {
  const ingredients: Ingredient[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}` as keyof Meal]?.trim();
    if (!name) continue;
    ingredients.push({
      name,
      measure: meal[`strMeasure${i}` as keyof Meal]?.trim() ?? '',
      image: `https://www.themealdb.com/images/ingredients/${encodeURIComponent(name)}.png`,
    });
  }
  return ingredients;
}

function recipeSteps(text: string): string[] {
  const paragraphs = text.split(/\r?\n\s*\r?\n/).map((part) => part.trim()).filter(Boolean);
  if (paragraphs.length > 1) return paragraphs;

  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  return lines.length > 1 && lines.every((line) => /[.!?]["”)]?$/.test(line)) ? lines : [];
}

function webLink(value?: string | null): URL | null {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value);
    return (url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

@Component({
  imports: [AsyncPipe, RouterLink, Icon, MealCard, Photo, StatusMessage],
  templateUrl: './meal-details.html',
  styleUrl: './meal-details.css',
})
export class MealDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly meals = inject(MealService);
  protected readonly favorites = inject(FavoritesService);
  protected readonly refreshMeal = new BehaviorSubject<void>(undefined);
  protected readonly refreshRelated = new BehaviorSubject<void>(undefined);
  protected readonly mealState = toSignal(this.route.data.pipe(
    switchMap((data) => {
      const result = data['mealState'] as ResolvedMeal;
      if (!result.failed) return of({ status: 'ready' as const, data: result.meal });

      const id = this.route.snapshot.paramMap.get('id') ?? '';
      return this.refreshMeal.pipe(
        switchMap(() => loadState(this.meals.getMeal(id))),
      );
    }),
  ), { initialValue: { status: 'loading' } });

  private readonly meal = computed(() => {
    const state = this.mealState();
    return state.status === 'ready' ? state.data : null;
  });

  protected readonly related$ = combineLatest([toObservable(this.meal), this.refreshRelated]).pipe(
    switchMap(([meal]) => loadState(meal?.strCategory
      ? this.meals.filterByCategory(meal.strCategory).pipe(
        map((meals) => meals.filter((other) => other.idMeal !== meal.idMeal).slice(0, 4)),
      )
      : of<MealSummary[]>([]))),
  );

  protected readonly ingredientsFor = ingredientsFor;
  protected readonly recipeSteps = recipeSteps;

  protected tags(meal: Meal): string[] {
    return [...new Set(meal.strTags?.split(',').map((tag) => tag.trim()).filter(Boolean) ?? [])];
  }

  protected videoLink(meal: Meal): string | undefined {
    const url = webLink(meal.strYoutube);
    if (url && ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'].includes(url.hostname)) return url.href;
    return undefined;
  }

  protected sourceLink(meal: Meal): string | undefined {
    return webLink(meal.strSource)?.href;
  }
}
