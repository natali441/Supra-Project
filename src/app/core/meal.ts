type IngredientNumber =
  | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10
  | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20;

type IngredientField = `strIngredient${IngredientNumber}` | `strMeasure${IngredientNumber}`;

export interface MealSummary {
  idMeal: string;
  strMeal: string;
  strMealThumb?: string | null;
  strCategory?: string | null;
  strArea?: string | null;
  strCountry?: string | null;
}

export interface Meal extends MealSummary, Partial<Record<IngredientField, string | null>> {
  strInstructions?: string | null;
  strTags?: string | null;
  strYoutube?: string | null;
  strSource?: string | null;
}

export interface Category {
  idCategory: string;
  strCategory: string;
  strCategoryThumb?: string | null;
}

export interface Area {
  strArea: string;
  strCountry?: string | null;
}

export interface Ingredient {
  name: string;
  measure: string;
  image: string;
}

export interface MealsResponse<T> {
  meals: T[] | null;
}

export interface CategoriesResponse {
  categories: Category[] | null;
}

export function isMealId(id: string): boolean {
  return /^\d+$/.test(id);
}

export function mealMeta(meal: MealSummary): string {
  return [meal.strCategory, meal.strArea || meal.strCountry].filter(Boolean).join(' · ');
}
