import { seedItems } from './catalogSeed.js';

const STORAGE_KEY = 'kairo-catalog-v1';
const validSortFields = new Set(['name', 'year', 'score', 'episodes', 'type']);

function readItems() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedItems));
    return seedItems;
  }

  const parsed = JSON.parse(stored);
  if (!Array.isArray(parsed)) {
    throw new Error('The saved catalog is not valid. Clear this browser’s catalog data and try again.');
  }
  return parsed;
}

function writeItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function nextId(items) {
  return items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
}

export async function getItemsList(query = '') {
  await Promise.resolve();
  const params = new URLSearchParams(query.replace(/^\?/, ''));
  let items = readItems();
  const search = params.get('search')?.trim().toLowerCase() || '';
  const status = params.get('status') || '';
  const type = params.get('type') || '';
  const genre = params.get('genre') || '';
  const minScore = Number(params.get('minScore')) || 0;
  const yearFrom = Number(params.get('yearFrom')) || 0;
  const yearTo = Number(params.get('yearTo')) || 0;

  if (search) {
    items = items.filter((item) =>
      `${item.name} ${item.genre} ${item.description}`.toLowerCase().includes(search));
  }
  if (status) items = items.filter((item) => item.status === status);
  if (type) items = items.filter((item) => item.type === type);
  if (genre) items = items.filter((item) => item.genre.split(', ').includes(genre));
  if (minScore) items = items.filter((item) => Number(item.score) >= minScore);
  if (yearFrom) items = items.filter((item) => Number(item.year) >= yearFrom);
  if (yearTo) items = items.filter((item) => Number(item.year) <= yearTo);

  const requestedSort = params.get('sort') || 'name';
  const sort = validSortFields.has(requestedSort) ? requestedSort : 'name';
  const order = params.get('order') === 'desc' ? -1 : 1;
  items = [...items].sort((a, b) => {
    const left = a[sort];
    const right = b[sort];
    if (typeof left === 'number' && typeof right === 'number') return (left - right) * order;
    return String(left ?? '').localeCompare(String(right ?? '')) * order;
  });

  const total = items.length;
  const requestedLimit = params.get('limit') || '12';
  const limit = Math.max(1, requestedLimit === 'all' ? total : Number(requestedLimit) || 12);
  const page = Math.max(1, Number(params.get('page')) || 1);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const data = items.slice((safePage - 1) * limit, safePage * limit);
  return { data, total, page: safePage, limit, totalPages };
}

export async function getItem(id) {
  await Promise.resolve();
  const item = readItems().find((entry) => String(entry.id) === String(id));
  if (!item) throw new Error('Title not found');
  return item;
}

export async function createItem(item) {
  await Promise.resolve();
  const items = readItems();
  const created = { ...item, id: nextId(items) };
  writeItems([...items, created]);
  return created;
}

export async function updateItem(id, changes) {
  await Promise.resolve();
  const items = readItems();
  const index = items.findIndex((item) => String(item.id) === String(id));
  if (index < 0) throw new Error('Title not found');
  const updated = { ...items[index], ...changes, id: items[index].id };
  items[index] = updated;
  writeItems(items);
  return updated;
}

export async function deleteItem(id) {
  await Promise.resolve();
  const items = readItems();
  if (!items.some((item) => String(item.id) === String(id))) throw new Error('Title not found');
  writeItems(items.filter((item) => String(item.id) !== String(id)));
  return true;
}
