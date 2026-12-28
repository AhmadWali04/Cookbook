// Search, meal types, filters, sorting and the table view. Every recipe is already in the page; this only shows, hides and orders.
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const items = [...document.querySelectorAll<HTMLElement>('.item')].map((el) => ({
  el, type: el.dataset.type!, name: el.dataset.name!, added: Number(el.dataset.added),
  ing: JSON.parse(el.dataset.ing!) as string[], card: el.classList.contains('card'),
  // a recipe that has no times or difficulty yet is NaN here, which matches no filter
  prep: Number(el.dataset.prep), total: Number(el.dataset.total), difficulty: Number(el.dataset.difficulty),
}));
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const search = $<HTMLInputElement>('q'), sort = $<HTMLSelectElement>('sort');
const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private window */ } },
};
let view = store.get('view') === 'table' ? 'table' : 'gallery', telling = 0;
sort.value = store.get('sort') ?? 'new';
if (!sort.value) sort.value = 'new';

// The filters last until the tab is closed, so they are still set when you come back from a recipe.
const filters = { prep: $<HTMLSelectElement>('f-prep'), total: $<HTMLSelectElement>('f-total'), difficulty: $<HTMLSelectElement>('f-difficulty') };
const keep = () => { try { sessionStorage.setItem('filters', JSON.stringify(Object.values(filters).map((f) => f.value))); } catch { /* private window */ } };
try { (JSON.parse(sessionStorage.getItem('filters') ?? '[]') as string[]).forEach((v, i) => { Object.values(filters)[i].value = v; }); } catch { /* private window */ }
const fits = (it: Item) =>
  (!filters.prep.value || it.prep <= Number(filters.prep.value)) &&
  (!filters.total.value || it.total <= Number(filters.total.value)) &&
  (!filters.difficulty.value || it.difficulty <= Number(filters.difficulty.value));
function clearAll() {
  search.value = '';
  for (const f of Object.values(filters)) f.value = '';
  keep();
  update();
}

function update() {
  const filtered = Object.values(filters).some((f) => f.value);
  const type = decodeURIComponent(location.hash.slice(1));
  const words = plain(search.value).split(/\s+/).filter(Boolean);
  const counts: Record<string, number> = {};
  let shown = 0;
  for (const it of items) {
    const name = plain(it.name + ' ' + it.type);
    const missing = words.filter((w) => !name.includes(w));
    const found = fits(it) && missing.every((w) => it.ing.some((i) => plain(i).includes(w)));
    if (it.card && found) { counts[it.type] = (counts[it.type] ?? 0) + 1; counts[''] = (counts[''] ?? 0) + 1; }
    const show = found && (!type || it.type === type);
    it.el.hidden = !show;
    if (it.card && show) shown++;
    const hit = it.el.querySelector<HTMLElement>('.hit');
    if (hit) {
      const why = found && missing.length ? it.ing.find((i) => plain(i).includes(missing[0])) : undefined;
      hit.hidden = !why;
      hit.textContent = why ? 'Has ' + why : '';
    }
  }
  document.querySelectorAll<HTMLElement>('#types a').forEach((a) => {
    a.toggleAttribute('aria-current', a.dataset.type === type);
    if (a.dataset.type === type) a.setAttribute('aria-current', 'true');
    a.querySelector('.count')!.textContent = String(counts[a.dataset.type!] ?? 0);
  });
  document.querySelectorAll<HTMLDetailsElement>('[data-group]').forEach((g) => {
    const n = type && type !== g.dataset.group ? 0 : counts[g.dataset.group!] ?? 0;
    g.hidden = !n;
    g.querySelector('.count')!.textContent = String(n);
    if (words.length || type || filtered) g.open = true;
  });
  $('gallery').hidden = view !== 'gallery' || !shown;
  $('table').hidden = view !== 'table' || !shown;
  for (const v of ['gallery', 'table']) $('v-' + v).setAttribute('aria-pressed', String(v === view));
  $('clear').hidden = !search.value;
  $('f-clear').hidden = !filtered;
  for (const f of Object.values(filters)) f.classList.toggle('on', !!f.value);
  $('none').hidden = !!shown;
  if (!shown) {
    $('none').querySelector('h2')!.textContent = filtered ? 'No recipe matches these filters' : words.length ? `No recipe matches “${search.value.trim()}”` : 'Nothing here yet';
    $('none').querySelector('p')!.textContent = filtered ? 'Try a longer time or a harder difficulty, or look in every meal type.' : words.length ? 'Try one ingredient, like garlic, or look in every meal type.' : 'This meal type has no recipes so far.';
    $('reset').textContent = filtered ? 'Clear search and filters' : words.length ? 'Clear search' : 'Show all recipes';
  }
  clearTimeout(telling);
  telling = window.setTimeout(() => { $('told').textContent = words.length || filtered ? `${shown} ${shown === 1 ? 'recipe' : 'recipes'} found` : ''; }, 250);
}

function order() {
  const by = { new: (a: Item, b: Item) => b.added - a.added, old: (a: Item, b: Item) => a.added - b.added, az: (a: Item, b: Item) => a.name.localeCompare(b.name) }[sort.value as 'new' | 'old' | 'az'];
  for (const it of [...items].sort(by)) it.el.parentElement!.append(it.el);
}
type Item = (typeof items)[number];

search.addEventListener('input', update);
$('clear').addEventListener('click', () => { search.value = ''; update(); search.focus(); });
$('reset').addEventListener('click', () => { if (search.value || Object.values(filters).some((f) => f.value)) clearAll(); else location.hash = ''; });
$('f-clear').addEventListener('click', () => { for (const f of Object.values(filters)) f.value = ''; keep(); update(); filters.prep.focus(); });
for (const f of Object.values(filters)) f.addEventListener('change', () => { keep(); update(); });
sort.addEventListener('change', () => { store.set('sort', sort.value); order(); });
for (const v of ['gallery', 'table']) $('v-' + v).addEventListener('click', () => { view = v; store.set('view', v); update(); });
addEventListener('hashchange', update);
addEventListener('pageshow', update); // the browser may bring back a typed search
addEventListener('keydown', (e) => {
  if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName ?? '')) { e.preventDefault(); search.focus(); }
  if (e.key === 'Escape' && search.value) $('clear').click();
});
// the photo of the card you open grows into the recipe page
$('gallery').addEventListener('click', (e) => {
  const pic = (e.target as HTMLElement).closest('.card')?.querySelector<HTMLElement>('.pic:not(.index)');
  document.querySelectorAll<HTMLElement>('.card .pic').forEach((p) => { p.style.viewTransitionName = p === pic ? 'dish' : ''; });
  try { sessionStorage.setItem('from', location.hash); } catch { /* fine without */ }
});
order();
update();
