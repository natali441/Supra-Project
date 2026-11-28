import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BehaviorSubject, map, switchMap } from 'rxjs';
import { loadState } from '../../core/load-state';
import { mealMeta } from '../../core/meal';
import { MealService } from '../../core/meal.service';
import { SearchTerm } from '../../core/search';
import { CategoryCard } from '../../shared/category-card';
import { Icon } from '../../shared/icon';
import { Photo } from '../../shared/photo';
import { SearchForm } from '../../shared/search-form';
import { StatusMessage } from '../../shared/status-message';

const FEATURED_CATEGORIES = ['Beef', 'Chicken', 'Dessert', 'Lamb', 'Pasta', 'Seafood', 'Vegetarian', 'Breakfast'];
const FEATURED_AREAS = [
  'American', 'British', 'Chinese', 'French', 'Greek', 'Indian',
  'Italian', 'Japanese', 'Mexican', 'Moroccan', 'Thai', 'Turkish',
];

@Component({
  imports: [AsyncPipe, RouterLink, CategoryCard, Icon, Photo, SearchForm, StatusMessage],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly meals = inject(MealService);
  private readonly router = inject(Router);
  protected readonly refreshRandom = new BehaviorSubject<void>(undefined);
  protected readonly refreshCategories = new BehaviorSubject<void>(undefined);
  protected readonly refreshAreas = new BehaviorSubject<void>(undefined);
  protected readonly mealMeta = mealMeta;

  protected readonly random$ = this.refreshRandom.pipe(
    switchMap(() => loadState(this.meals.getRandomMeal())),
  );

  protected readonly categories$ = this.refreshCategories.pipe(
    switchMap(() => loadState(this.meals.getCategories().pipe(
      map((categories) => FEATURED_CATEGORIES.flatMap(
        (name) => categories.filter((category) => category.strCategory === name),
      )),
    ))),
  );

  protected readonly areas$ = this.refreshAreas.pipe(
    switchMap(() => loadState(this.meals.getAreas().pipe(
      map((areas) => FEATURED_AREAS.flatMap((name) => areas.filter((area) => area.strArea === name))),
    ))),
  );

  protected search({ query, mode }: SearchTerm): void {
    void this.router.navigate(['/search'], { queryParams: { q: query || null, mode: mode === 'name' ? null : mode } });
  }
}
