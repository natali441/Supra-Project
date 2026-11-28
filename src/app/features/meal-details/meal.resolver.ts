import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { Meal, isMealId } from '../../core/meal';
import { MealService } from '../../core/meal.service';

export type ResolvedMeal = { meal: Meal | null; failed: boolean };

export const resolveMeal: ResolveFn<ResolvedMeal> = (route) => {
  const meals = inject(MealService);
  const id = route.paramMap.get('id') ?? '';
  if (!isMealId(id)) return { meal: null, failed: false };

  return meals.getMeal(id).pipe(
    map((meal) => ({ meal, failed: false })),
    catchError(() => of({ meal: null, failed: true })),
  );
};
