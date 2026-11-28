export type SearchMode = 'name' | 'ingredient' | 'letter';

export interface SearchTerm {
  query: string;
  mode: SearchMode;
}

export interface SearchCriteria extends SearchTerm {
  category: string;
  area: string;
}

export function isSearchMode(value: string | null): value is SearchMode {
  return value === 'name' || value === 'ingredient' || value === 'letter';
}

export function isValidTerm({ query, mode }: SearchTerm): boolean {
  return mode !== 'letter' || !query || /^[a-z]$/i.test(query);
}
