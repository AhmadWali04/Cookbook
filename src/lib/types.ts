// The meal types, in the order the gallery shows them. To add one, add it here and in .pages.yml.
// The recipe box in the header is drawn with six cards, so a seventh also needs a change in public/recipe-box.js.
export const TYPES = ['Dessert', 'Dinner', 'Sauce', 'Breakfast', 'Sides', 'Meal Prep'] as const;
export const slug = (t: string) => t.toLowerCase().replaceAll(' ', '-');
