# Notes for Claude

Ahmad's cookbook: a static Astro site, one Markdown file per recipe in `src/recipes`. See README.md for the layout and the recipe format.

- Recipe pages hold only Ingredients, Steps and Notes (tips and credits), in that order, under `##` headings. `###` groups inside them are fine. The times, difficulty and description (frontmatter) and Macros button (`src/data`) are added around them by the page.
- When a recipe's ingredients change, update `src/data/macro-inputs.json` and run `npm run macros`. Do not edit `macros.json` by hand.
- Keep his wording and spelling in recipes. Do not add, convert or correct amounts unless he asks.
- When adding a photo: turn HEIC into JPG, apply its rotation, shrink it to 2000px at most, and remove all metadata (iPhone photos carry the location, and this repo is public).
- The look is mature, warm and bare bones: cream and brown palette, light mode only, faint paper grain. Cards grow slightly on hover. No pastel tags, emoji or cartoon effects.
- Run `npm run build` before pushing.
