import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Meal } from './meal';
import { MealService } from './meal.service';

const API = 'https://www.themealdb.com/api/json/v1/1/';
const PENNE: Meal = { idMeal: '52771', strMeal: 'Spicy Arrabiata Penne', strCategory: 'Vegetarian' };
const SOUP: Meal = { idMeal: '52814', strMeal: 'Cabbage Soup' };

describe('MealService', () => {
  let service: MealService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(MealService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('reads the random recipe', async () => {
    const result = firstValueFrom(service.getRandomMeal());
    const request = http.expectOne(API + 'random.php');
    expect(request.request.method).toBe('GET');
    request.flush({ meals: [PENNE] });
    expect(await result).toEqual(PENNE);
  });

  it('encodes a name search and preserves the parameter value', async () => {
    const result = firstValueFrom(service.searchByName('fish & chips'));
    const request = http.expectOne(API + 'search.php?s=fish%20%26%20chips');
    expect(request.request.params.get('s')).toBe('fish & chips');
    request.flush({ meals: [SOUP] });
    expect(await result).toEqual([SOUP]);
  });

  it('lowercases a first-letter search and normalizes null results', async () => {
    const result = firstValueFrom(service.searchByLetter('X'));
    http.expectOne(API + 'search.php?f=x').flush({ meals: null });
    expect(await result).toEqual([]);
  });

  it('looks up recipes by ID and reuses successful details', async () => {
    const result = firstValueFrom(service.getMeal(PENNE.idMeal));
    http.expectOne(API + 'lookup.php?i=52771').flush({ meals: [PENNE] });
    expect(await result).toEqual(PENNE);
    expect(await firstValueFrom(service.getMeal(PENNE.idMeal))).toEqual(PENNE);
    http.expectNone(API + 'lookup.php?i=52771');
  });

  it('returns null for a missing recipe', async () => {
    const result = firstValueFrom(service.getMeal('123'));
    http.expectOne(API + 'lookup.php?i=123').flush({ meals: null });
    expect(await result).toBeNull();
  });

  it('combines ingredient, category, and cuisine filters by recipe ID', async () => {
    const result = firstValueFrom(service.findMeals({
      query: 'olive oil', mode: 'ingredient', category: 'Vegetarian', area: 'Italy',
    }));
    http.expectOne(API + 'filter.php?i=olive%20oil').flush({ meals: [PENNE, SOUP] });
    http.expectOne(API + 'filter.php?c=Vegetarian').flush({ meals: [PENNE, SOUP] });
    http.expectOne(API + 'filter.php?a=Italy').flush({
      meals: [{ idMeal: PENNE.idMeal, strMeal: PENNE.strMeal, strCountry: 'Italy' }],
    });
    expect(await result).toEqual([PENNE]);
  });

  it('reads the category list for multiple subscribers with one request', async () => {
    const first = firstValueFrom(service.getCategories());
    const second = firstValueFrom(service.getCategories());
    const category = { idCategory: '1', strCategory: 'Beef' };
    http.expectOne(API + 'categories.php').flush({ categories: [category] });
    expect(await first).toEqual([category]);
    expect(await second).toEqual([category]);
  });

  it('keeps distinct countries that share a cuisine label', async () => {
    const result = firstValueFrom(service.getAreas());
    const congo = { strArea: 'Congolese', strCountry: 'Republic of the Congo' };
    const drCongo = { strArea: 'Congolese', strCountry: 'Democratic Republic of the Congo' };
    http.expectOne(API + 'list.php?a=list').flush({ meals: [congo, drCongo, congo] });
    expect(await result).toEqual([congo, drCongo]);
  });

  it('surfaces API errors so the page can offer a retry', async () => {
    const result = firstValueFrom(service.getRandomMeal());
    const assertion = expect(result).rejects.toBeInstanceOf(HttpErrorResponse);
    http.expectOne(API + 'random.php').flush(null, { status: 503, statusText: 'Unavailable' });
    await assertion;
  });
});
