import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Category } from '../core/meal';
import { Photo } from './photo';

@Component({
  selector: 'app-category-card',
  imports: [RouterLink, Photo],
  template: `
    <a class="card category-card" routerLink="/search" [queryParams]="{ c: category().strCategory }">
      <img [appPhoto]="category().strCategoryThumb" alt="" width="96" height="68" loading="lazy">
      <span lang="en">{{ category().strCategory }}</span>
    </a>
  `,
  styles: `
    .category-card {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      height: 100%;
      justify-items: center;
      align-content: center;
      gap: .65rem;
      padding: .85rem .4rem;
      color: var(--ink);
      font-weight: 600;
      text-align: center;
      text-decoration: none;
    }
    img { max-width: 100%; object-fit: contain; background: var(--image); border-radius: var(--radius); }
    span { max-width: 100%; overflow-wrap: anywhere; }
    .category-card:hover { border-color: var(--accent); }
    @media (max-width: 600px) { .category-card { font-size: .9rem; } }
  `,
})
export class CategoryCard {
  readonly category = input.required<Category>();
}
