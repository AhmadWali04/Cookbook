import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { marked, type Token, type Tokens } from 'marked';

export type Recipe = CollectionEntry<'recipes'>;

const photos = import.meta.glob<{ default: ImageMetadata }>('/src/photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', { eager: true });

export const all = async () =>
  (await getCollection('recipes')).sort((a, b) => +b.data.added - +a.data.added);

/** The photo a recipe names. One that is missing is reported in the build and left out, so it never stops the site. */
export function photoOf(r: Recipe) {
  if (!r.data.photo) return;
  const found = photos['/src/photos/' + r.data.photo.split('/').pop()];
  if (!found) console.warn(`[cookbook] ${r.id}: no such photo ${r.data.photo}`);
  return found?.default;
}

/** Splits a recipe on its ## headings: Ingredients, Steps, Notes. */
export function sections(r: Recipe) {
  const out: { title: string; tokens: Token[] }[] = [];
  for (const t of marked.lexer(r.body ?? '')) {
    if (t.type === 'heading' && t.depth <= 2) out.push({ title: t.text, tokens: [] });
    else if (t.type !== 'space') {
      if (!out.length) out.push({ title: '', tokens: [] });
      out.at(-1)!.tokens.push(t);
    }
  }
  return out;
}

const is = (name: RegExp) => (s: { title: string }) => name.test(s.title);
export const isIngredients = is(/^ingredients$/i);
export const isSteps = is(/^(steps|method|directions|instructions)$/i);

/** The ingredients as plain lines, for search and for the index card shown when there is no photo. */
export const ingredients = (r: Recipe) => lines(r, isIngredients);
export const steps = (r: Recipe) => lines(r, isSteps);

const lines = (r: Recipe, which: typeof isSteps) =>
  (sections(r).find(which)?.tokens ?? [])
    .filter((t): t is Tokens.List => t.type === 'list')
    .flatMap((l) => l.items.map((i) => i.text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '')));

/** Minutes as words: 90 is 1 hr 30 min. */
export const time = (m: number) => [m >= 60 && `${Math.floor(m / 60)} hr`, (m % 60 || !m) && `${m % 60} min`].filter(Boolean).join(' ');

export const html = (tokens: Token[]) => marked.parser(tokens as Token[]);

/** A list whose lines can be ticked off. Numbers restart under each ### heading, as written. */
export function checklist(tokens: Token[], key: string) {
  let n = 0;
  return tokens
    .map((t) => {
      if (t.type !== 'list') return html([t]);
      const list = t as Tokens.List;
      const tag = list.ordered ? 'ol' : 'ul';
      const items = list.items.map((item, i) => {
        const line = item.tokens.filter((x) => x.type === 'text' || x.type === 'paragraph');
        const rest = item.tokens.filter((x) => !line.includes(x) && x.type !== 'space');
        const text = line.map((x) => marked.Parser.parseInline((x as Tokens.Text).tokens ?? [])).join('<br>');
        const number = list.ordered ? `<b>${Number(list.start || 1) + i}</b>` : '';
        return `<li><label>${number}<input type="checkbox" id="${key}${n++}"><span>${text}</span></label>${rest.length ? html(rest) : ''}</li>`;
      });
      return `<${tag}>${items.join('')}</${tag}>`;
    })
    .join('');
}
