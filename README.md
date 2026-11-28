# Supra

Supra is a Georgian-language recipe browser for a university Angular project. Find recipes, browse categories and cuisines, read preparation instructions, and save favorites in the browser.

## Run locally

Use Node.js 24 (24.15 or newer) and npm.

```sh
npm ci
npm start
```

Open `http://localhost:4200`.

## Features

| Route | Function |
| --- | --- |
| `/` | Get a random recipe and browse featured categories and cuisines. |
| `/search` | Search by name, ingredient, or Latin initial. Combine category and cuisine filters and sort by recipe name. |
| `/categories` | Browse all categories. |
| `/meal/:id` | Read ingredients, quantities, and instructions. Follow video or source links when available. |
| `/favorites` | Open or remove recipes saved on this browser. |

## Stack and API

Angular 22 standalone components, Angular Router, strict TypeScript, HttpClient, RxJS, Signals, plain CSS, and LocalStorage.

TheMealDB supplies recipe text, categories, and photos through its v1 educational test key `1`. The app keeps recipe content in the API's original language and combines independent filters by meal ID. Favorites are stored per browser origin. [TheMealDB API guide](https://themealdb.com/documentation)

Noto Sans Georgian is distributed under the SIL Open Font License. [Font license](public/fonts/OFL.txt)

## Test and build

```sh
npm test
npm run build
```

The build writes the site and dependency licenses to `dist/supra`. For a Netlify preview, import the repository. `netlify.toml` sets the build command, publish directory, Node version, and fallback for direct route URLs. [Angular on Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/angular/)

The [presentation guide](PRESENTATION.md) explains the implementation.
