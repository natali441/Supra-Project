import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../core/favorites.service';
import { MealSummary, mealMeta } from '../core/meal';
import { Icon } from './icon';
import { Photo } from './photo';

@Component({
  selector: 'app-meal-card',
  imports: [RouterLink, Icon, Photo],
  templateUrl: './meal-card.html',
  styleUrl: './meal-card.css',
})
export class MealCard {
  readonly meal = input.required<MealSummary>();
  protected readonly favorites = inject(FavoritesService);
  protected readonly mealMeta = mealMeta;
}
