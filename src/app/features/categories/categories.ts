import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { BehaviorSubject, switchMap } from 'rxjs';
import { loadState } from '../../core/load-state';
import { MealService } from '../../core/meal.service';
import { CategoryCard } from '../../shared/category-card';
import { StatusMessage } from '../../shared/status-message';

@Component({
  imports: [AsyncPipe, CategoryCard, StatusMessage],
  templateUrl: './categories.html',
})
export class Categories {
  protected readonly refresh = new BehaviorSubject<void>(undefined);
  private readonly meals = inject(MealService);

  protected readonly categories$ = this.refresh.pipe(switchMap(() => loadState(this.meals.getCategories())));
}
