const API_BASE_URL = 'https://kitsu.io/api/edge';
const artworkCache = new Map();
const artworkRequests = new Map();
const ignoredWords = new Set(['a', 'an', 'and', 'of', 'the', 'to']);

function normalizeTitle(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function getTitleNames(attributes) {
  return [
    ...Object.values(attributes.titles || {}),
    attributes.canonicalTitle,
    ...(attributes.abbreviatedTitles || []),
  ].filter(Boolean);
}

function findArtworkMatch(entries, title) {
  const normalizedTitle = normalizeTitle(title);
  const titleWords = new Set(normalizedTitle.split(' ').filter((word) => !ignoredWords.has(word)));

  const rankedEntries = entries.map((entry) => {
    const names = getTitleNames(entry.attributes);
    const normalizedNames = names.map(normalizeTitle);
    const exactMatch = normalizedNames.includes(normalizedTitle);
    const bestOverlap = normalizedNames.reduce((best, name) => {
      const nameWords = new Set(name.split(' ').filter((word) => !ignoredWords.has(word)));
      const overlap = [...titleWords].filter((word) => nameWords.has(word)).length;
      return Math.max(best, overlap / Math.max(titleWords.size, 1));
    }, 0);

    return { entry, exactMatch, bestOverlap };
  });

  return rankedEntries.find(({ exactMatch }) => exactMatch)?.entry
    || rankedEntries.find(({ bestOverlap }) => bestOverlap >= 0.7)?.entry
    || null;
}

export function getTitleArtwork(item) {
  const type = item?.type === 'Manga' ? 'manga' : 'anime';
  const name = String(item?.name || '').trim();
  if (!name) return Promise.reject(new Error('A title name is required to find artwork.'));

  const cacheKey = `${type}:${normalizeTitle(name)}`;
  if (artworkCache.has(cacheKey)) return Promise.resolve(artworkCache.get(cacheKey));
  if (artworkRequests.has(cacheKey)) return artworkRequests.get(cacheKey);

  const query = new URLSearchParams({ 'filter[text]': name, 'page[limit]': '10' });
  const request = fetch(`${API_BASE_URL}/${type}?${query}`, {
    headers: { Accept: 'application/vnd.api+json' },
  }).then((response) => {
    if (!response.ok) throw new Error(`Kitsu artwork lookup failed (${response.status}).`);
    return response.json();
  }).then((payload) => {
    if (!Array.isArray(payload.data)) throw new Error('Kitsu returned an invalid artwork response.');

    const match = findArtworkMatch(payload.data, name);
    if (!match) throw new Error(`No matching Kitsu artwork was found for "${name}".`);

    const { posterImage, coverImage } = match.attributes;
    const posterUrl = posterImage?.medium || posterImage?.large || posterImage?.small
      || posterImage?.tiny || posterImage?.original;
    if (!posterUrl) throw new Error(`Kitsu has no poster image for "${name}".`);

    return {
      posterUrl,
      coverUrl: coverImage?.large || coverImage?.small || coverImage?.original || posterUrl,
    };
  });

  const trackedRequest = request.then(
    (artwork) => {
      artworkCache.set(cacheKey, artwork);
      artworkRequests.delete(cacheKey);
      return artwork;
    },
    (error) => {
      artworkRequests.delete(cacheKey);
      throw error;
    },
  );
  artworkRequests.set(cacheKey, trackedRequest);
  return trackedRequest;
}
