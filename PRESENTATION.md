# Supra implementation guide

## Angular components

`App` provides the header, the main router outlet, and the footer. The five route components live in `src/app/features`. Shared controls live in `src/app/shared`. Both Home and Search use `SearchForm`, while Search and recipe details reuse `MealCard`. Services belong in `src/app/core` because several routes need the same data or state.

## Routing

Angular Router loads each page component when its route is opened. The detail route reads the ID from `/meal/:id`. Its resolver validates that the ID is numeric, loads the recipe, and distinguishes an unavailable recipe from a failed request. Search writes its term, mode, and filters to the URL so the browser's Back and Forward buttons can restore them. An unknown path redirects to Home.

## HttpClient and API integration

`MealService` is the only place that requests JSON from TheMealDB. It passes query parameters through HttpClient to handle encoding and applies a timeout. Angular components consume the typed results and display loading, empty, and failure feedback. The API returns full data for lookups and summaries for some filters. When a search has multiple filters, the service requests each supported endpoint and keeps only the recipe IDs that appear in every response. The detail page requests a full recipe when needed. The cuisine selector sends the country value when TheMealDB supplies it.

## TypeScript interfaces

`MealSummary` represents the information returned by a list endpoint. `Meal` extends it with instructions, links, tags, and up to 20 ingredient and quantity fields. Optional and nullable fields reflect what the API can omit. The details page pairs each numbered ingredient field with its quantity and skips blank ingredient names. It uses the API text as provided.

## RxJS

HttpClient returns Observables. On the search page, `debounceTime` waits for a short pause in typing. `distinctUntilChanged` prevents reprocessing identical URL criteria. `switchMap` unsubscribes from an older request when a new search starts. `forkJoin` waits for the independent filters before their results are compared. Cached category and cuisine responses are shared across routes.

## Signals and LocalStorage

`FavoritesService` stores an ordered list of unique IDs in a Signal and derives its count with `computed`. Toggling a heart updates the header, cards, and favorites page through the same service. The service serializes the IDs as JSON under `favorites` in LocalStorage and reads them when the app starts. The favorites page looks up the details needed to render saved rows.

## Responsive CSS

CSS variables define the colors, spacing, and border radii. Grid divides the home hero, search, and recipe details into columns. Media queries stack columns when space is limited. Flexbox lets navigation, actions, and filter buttons wrap. Fixed image aspect ratios reserve space before photos load.

## Unit testing

Run `npm test` to execute the Vitest suite. Angular's `HttpTestingController` checks request URLs and parameters, supplies controlled responses, and verifies that no unexpected requests were made. Favorites tests cover additions, removals, duplicate prevention, reload persistence, clearing, and malformed stored data.
