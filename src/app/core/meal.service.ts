import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map, of, shareReplay, tap } from 'rxjs';
import { Area, CategoriesResponse, Meal, MealSummary, MealsResponse } from './meal';
import { SearchCriteria } from './search';

const API = 'https://www.themealdb.com/api/json/v1/1/';
const REQUEST_TIMEOUT = 12_000;

@Injectable({ providedIn: 'root' })
export class MealService {
  private readonly http = inject(HttpClient);
  private readonly details = new Map<string, Meal>();

  private readonly categories = this.http.get<CategoriesResponse>(API + 'categories.php', {
    timeout: REQUEST_TIMEOUT,
  }).pipe(
    map((response) => response.categories ?? []),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  private readonly areas = this.getMeals<Area>('list', { a: 'list' }).pipe(
    map((areas) => {
      const byCountry = new Map<string, Area>();
      for (const area of areas) {
        if (area.strArea?.trim()) byCountry.set(area.strCountry || area.strArea, area);
      }
      return [...byCountry.values()].sort((a, b) => a.strArea.localeCompare(b.strArea, 'en'));
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  getRandomMeal(): Observable<Meal | null> {
    return this.getMeals<Meal>('random').pipe(map((meals) => meals[0] ?? null));
  }

  getCategories() {
    return this.categories;
  }

  getAreas() {
    return this.areas;
  }

  searchByName(name: string): Observable<Meal[]> {
    return this.getMeals<Meal>('search', { s: name });
  }

  searchByLetter(letter: string): Observable<Meal[]> {
    return this.getMeals<Meal>('search', { f: letter.toLowerCase() });
  }

  filterByIngredient(ingredient: string): Observable<MealSummary[]> {
    return this.getMeals<MealSummary>('filter', { i: ingredient });
  }

  filterByCategory(category: string): Observable<MealSummary[]> {
    return this.getMeals<MealSummary>('filter', { c: category });
  }

  filterByArea(area: string): Observable<MealSummary[]> {
    return this.getMeals<MealSummary>('filter', { a: area });
  }

  getMeal(id: string): Observable<Meal | null> {
    const cached = this.details.get(id);
    if (cached) return of(cached);

    return this.getMeals<Meal>('lookup', { i: id }).pipe(
      map((meals) => meals[0] ?? null),
      tap((meal) => {
        if (meal) this.details.set(id, meal);
      }),
    );
  }

  findMeals({ query, mode, category, area }: SearchCriteria): Observable<MealSummary[]> {
    const requests: Observable<MealSummary[]>[] = [];
    if (query) {
      switch (mode) {
        case 'name': requests.push(this.searchByName(query)); break;
        case 'ingredient': requests.push(this.filterByIngredient(query)); break;
        case 'letter': requests.push(this.searchByLetter(query)); break;
      }
    }
    if (category) requests.push(this.filterByCategory(category));
    if (area) requests.push(this.filterByArea(area));
    if (!requests.length) return of([]);

    return forkJoin(requests).pipe(
      map(([first, ...rest]) => {
        const matches = rest.map((meals) => new Set(meals.map((meal) => meal.idMeal)));
        return first
          .filter((meal) => matches.every((ids) => ids.has(meal.idMeal)))
          .map((meal) => category && !meal.strCategory ? { ...meal, strCategory: category } : meal);
      }),
    );
  }

  private getMeals<T>(
    endpoint: 'list' | 'random' | 'search' | 'filter' | 'lookup',
    params: Record<string, string> = {},
  ): Observable<T[]> {
    return this.http.get<MealsResponse<T>>(API + endpoint + '.php', {
      params,
      timeout: REQUEST_TIMEOUT,
    }).pipe(map((response) => response.meals ?? []));
  }
}
