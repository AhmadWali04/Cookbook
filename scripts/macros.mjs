// Works out each recipe's macros from src/data/macro-inputs.json with the USDA FoodData Central API,
// and writes them to src/data/macros.json. Run it with: npm run macros
// The shared DEMO_KEY allows about 10 requests an hour (one run takes 6). For more, get a free key at
// https://fdc.nal.usda.gov/api-key-signup and run: FDC_API_KEY=yourkey npm run macros
import { readFile, writeFile } from 'node:fs/promises';

const data = new URL('../src/data/', import.meta.url);
const { foods, recipes } = JSON.parse(await readFile(new URL('macro-inputs.json', data), 'utf8'));
const NUTRIENTS = { kcal: 208, protein: 203, carbs: 205, fiber: 291, sugar: 269, fat: 204, saturated: 606, cholesterol: 601, sodium: 307 };

const ids = [...new Set(Object.values(foods))], per100 = {};
for (let i = 0; i < ids.length; i += 20) {
  const res = await fetch('https://api.nal.usda.gov/fdc/v1/foods', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Api-Key': process.env.FDC_API_KEY ?? 'DEMO_KEY' },
    body: JSON.stringify({ fdcIds: ids.slice(i, i + 20), format: 'abridged', nutrients: Object.values(NUTRIENTS) }),
  });
  if (!res.ok) throw new Error(`USDA API: ${res.status} ${await res.text()}`);
  for (const food of await res.json()) {
    per100[food.fdcId] = Object.fromEntries(food.foodNutrients.map((n) => [Number(n.number), n.amount]));
  }
}

const out = {};
for (const [id, { ingredients, ...about }] of Object.entries(recipes)) {
  const total = Object.fromEntries(Object.keys(NUTRIENTS).map((n) => [n, 0]));
  for (const [name, grams] of Object.entries(ingredients)) {
    const food = per100[foods[name]];
    if (food?.[NUTRIENTS.kcal] === undefined) throw new Error(`${id}: no USDA data for ${name}`);
    for (const [n, number] of Object.entries(NUTRIENTS)) total[n] += ((food[number] ?? 0) * grams) / 100;
  }
  out[id] = { ...about, ...Object.fromEntries(Object.entries(total).map(([n, v]) => [n, Math.round((v / about.servings) * 10) / 10])) };
}
await writeFile(new URL('macros.json', data), JSON.stringify(out, null, 2) + '\n');
console.log(`Wrote macros for ${Object.keys(out).length} recipes from ${ids.length} USDA foods.`);
