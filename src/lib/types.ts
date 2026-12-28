// The meal types, in the order the gallery shows them. To add one, add it here and in .pages.yml.
export const TYPES = ['Dessert', 'Dinner', 'Sauce', 'Breakfast', 'Sides', 'Meal Prep'] as const;
/** How hard a recipe is, easiest first. */
export const LEVELS = ['Easy', 'Medium', 'Hard'] as const;
export const slug = (t: string) => t.toLowerCase().replaceAll(' ', '-');
