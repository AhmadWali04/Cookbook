# Ahmad's cookbook

A static site built with [Astro](https://astro.build). Each recipe is one Markdown file in `src/recipes`, and its photo is in `src/photos`. Every push to `main` rebuilds the site and puts it on GitHub Pages.

## Put it online (once)

You need [Node](https://nodejs.org) 22 or newer and the [GitHub CLI](https://cli.github.com). In this folder:

```sh
git init -b main && git add . && git commit -m "Cookbook"
gh repo create cookbook --public --source=. --push
gh api -X POST "repos/{owner}/cookbook/pages" -f build_type=workflow
gh workflow run deploy.yml
```

The first automatic run fails because Pages is not switched on yet. The last command runs it again. The site is then at `https://<your-username>.github.io/cookbook/`.

The third command is the same as choosing **Settings > Pages > Source: GitHub Actions** on GitHub.

## Add a recipe

**With a form, on your phone or computer.** Sign in to [app.pagescms.org](https://app.pagescms.org) with GitHub, install its GitHub app on this repo only, and open the repo. Then: Recipes > Add a recipe > Save. The site updates by itself a few minutes later. `.pages.yml` sets up the form.

This repo is public, so photos in it can be downloaded as they were uploaded, including where they were taken. On an iPhone, tap **Options** in the photo picker and turn **Location** off.

**With a file.** Add `src/recipes/my-dish.md` and push:

```md
---
title: "My dish"
type: Dinner
description: "What it tastes like and where it is from."
photo: /photos/my-dish.jpg
added: "2026-12-26T18:00:00-05:00"
prep: 15
cook: 30
inactive: 0
difficulty: Easy
---

## Ingredients

### For the sauce

- 1 tbsp soy sauce

## Steps

1. Cook it.

## Notes

- Tips and credits.
```

- `type` is one of Dessert, Dinner, Sauce, Breakfast, Sides or Meal Prep.
- `photo` is optional. Without one, the card shows the ingredients. Use JPG, PNG or WebP (not HEIC).
- `prep`, `cook` and `inactive` are minutes, and `difficulty` is Easy, Medium or Hard. All are optional.
- `description` is optional and shows under the title.
- The file name is the web address. Link to another recipe with `[Birria Tacos](../birria-tacos/)`.

## Macros

The Macros button on a recipe shows numbers from the [USDA FoodData Central](https://fdc.nal.usda.gov) API. To add or change a recipe's, edit its servings and ingredient weights (in grams) in `src/data/macro-inputs.json`, then run:

```sh
npm run macros
```

A new ingredient also needs its USDA food number in the `foods` list at the top of that file. A recipe that is not in the file has no button.

## Work on it

```sh
npm install
npm run dev
```

| To change | Look in |
| --- | --- |
| Colours, type, spacing | `src/styles/site.css` |
| The gallery | `src/pages/index.astro`, `src/scripts/gallery.ts` |
| A recipe page | `src/pages/[id].astro` |
| Meal types | `src/lib/types.ts` and `.pages.yml` |

## Your own domain

Add the domain under Settings > Pages, then set `SITE_URL` (for example `https://cookbook.example.com`) in an `env:` block on the `withastro/action` step in `.github/workflows/deploy.yml`.
