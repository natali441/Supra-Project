import { AsyncPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Params, Router } from '@angular/router';
import { BehaviorSubject, combineLatest, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { loadState } from '../../core/load-state';
import { Area } from '../../core/meal';
import { MealService } from '../../core/meal.service';
import { SearchCriteria, SearchTerm, isSearchMode, isValidTerm } from '../../core/search';
import { MealCard } from '../../shared/meal-card';
import { SearchForm } from '../../shared/search-form';
import { StatusMessage } from '../../shared/status-message';

function readCriteria(params: ParamMap): SearchCriteria {
  const mode = params.get('mode');
  return {
    query: (params.get('q') ?? '').trim().slice(0, 100),
    mode: isSearchMode(mode) ? mode : 'name',
    category: (params.get('c') ?? '').trim(),
    area: (params.get('a') ?? '').trim(),
  };
}

const titleOrder = new Intl.Collator('en', { sensitivity: 'base' });

@Component({
  imports: [AsyncPipe, MealCard, SearchForm, StatusMessage],
  templateUrl: './search-page.html',
  styleUrl: './search-page.css',
})
export class SearchPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly meals = inject(MealService);

  protected readonly criteria = toSignal(this.route.queryParamMap.pipe(
    map(readCriteria),
    distinctUntilChanged((a, b) =>
      a.query === b.query && a.mode === b.mode && a.category === b.category && a.area === b.area),
  ), { requireSync: true });

  protected readonly searched = computed(() => {
    const { query, category, area } = this.criteria();
    return Boolean(query || category || area);
  });
  protected readonly valid = computed(() => isValidTerm(this.criteria()));
  protected readonly sort = signal<'asc' | 'desc'>('asc');

  protected readonly refreshResults = new BehaviorSubject<void>(undefined);
  protected readonly refreshCategories = new BehaviorSubject<void>(undefined);
  protected readonly refreshAreas = new BehaviorSubject<void>(undefined);

  private readonly results = toSignal(combineLatest([toObservable(this.criteria), this.refreshResults]).pipe(
    switchMap(([criteria]) => loadState(isValidTerm(criteria) ? this.meals.findMeals(criteria) : of([]))),
  ), { initialValue: { status: 'loading' } });

  protected readonly sortedResults = computed(() => {
    const state = this.results();
    if (state.status !== 'ready') return state;
    const direction = this.sort() === 'asc' ? 1 : -1;
    const data = [...state.data].sort((a, b) =>
      titleOrder.compare(a.strMeal, b.strMeal) * direction,
    );
    return { status: 'ready' as const, data };
  });

  protected readonly categories$ = this.refreshCategories.pipe(
    switchMap(() => loadState(this.meals.getCategories())),
  );
  protected readonly areas$ = this.refreshAreas.pipe(
    switchMap(() => loadState(this.meals.getAreas())),
  );

  protected search({ query, mode }: SearchTerm): void {
    this.update({ q: query || null, mode: mode === 'name' ? null : mode });
  }

  protected setCategory(category: string): void {
    this.update({ c: this.criteria().category === category ? null : category });
  }

  protected setArea(area: string): void {
    this.update({ a: area || null });
  }

  protected selectedArea(areas: Area[]): string {
    const selected = this.criteria().area;
    const match = areas.find((area) => area.strArea === selected);
    return match?.strCountry || selected;
  }

  protected clearFilters(): void {
    this.update({ c: null, a: null });
  }

  private update(queryParams: Params): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge',
    });
  }
}
