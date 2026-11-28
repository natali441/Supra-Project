import { Routes } from '@angular/router';
import { resolveMeal } from './features/meal-details/meal.resolver';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Supra · რეცეპტები',
    data: { description: 'მოძებნე რეცეპტები სახელით, ინგრედიენტითა და კატეგორიით.' },
    loadComponent: () => import('./features/home/home').then((page) => page.Home),
  },
  {
    path: 'search',
    title: 'რეცეპტების ძიება · Supra',
    data: { description: 'მოძებნე კერძი და გაფილტრე შედეგები კატეგორიისა და სამზარეულოს მიხედვით.' },
    loadComponent: () => import('./features/search/search-page').then((page) => page.SearchPage),
  },
  {
    path: 'categories',
    title: 'კატეგორიები · Supra',
    data: { description: 'დაათვალიერე რეცეპტები კატეგორიების მიხედვით.' },
    loadComponent: () => import('./features/categories/categories').then((page) => page.Categories),
  },
  {
    path: 'meal/:id',
    title: 'რეცეპტი · Supra',
    data: { description: 'ნახე რეცეპტის ინგრედიენტები, რაოდენობები და მომზადების წესი.' },
    resolve: { mealState: resolveMeal },
    loadComponent: () => import('./features/meal-details/meal-details').then((page) => page.MealDetails),
  },
  {
    path: 'favorites',
    title: 'ჩემი ფავორიტები · Supra',
    data: { description: 'ნახე ამ ბრაუზერში შენახული რეცეპტები.' },
    loadComponent: () => import('./features/favorites/favorites').then((page) => page.Favorites),
  },
  { path: '**', redirectTo: '' },
];
