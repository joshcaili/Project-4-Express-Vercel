export function getCover(item) {
  if (!item.images || !item.images.jpg) return '';
  const url = item.images.jpg.image_url;
  if (typeof url !== 'string') return '';
  return url.trim();
}

export function matchCatalog(book, titles) {
  if (book.mal_id || String(book.id).startsWith('mal:')) {
    for (const item of titles) {
      if (book.mal_id === item.mal_id || book.id === 'mal:' + item.mal_id) return item;
    }
    return null;
  }

  const name = book.title.trim().toLowerCase();
  const matches = titles.filter(item => item.title.toLowerCase() === name);
  if (matches.length === 1) return matches[0];
  return null;
}

export function parseCatalog(payload) {
  if (!payload || !Array.isArray(payload.data)) {
    throw new Error('Tenrai sent an invalid catalog. Please retry.');
  }

  const titles = new Map();
  for (const item of payload.data) {
    if (!item) continue;
    if (!Number.isSafeInteger(item.mal_id) || item.mal_id <= 0 ||
        typeof item.title !== 'string' || !item.title.trim()) continue;

    const authors = [];
    if (Array.isArray(item.authors)) {
      for (const author of item.authors) {
        if (!author) continue;
        if (typeof author.name !== 'string') continue;
        if (!author.name.trim()) continue;
        authors.push(author);
      }
    }
    titles.set(item.mal_id, { ...item, title: item.title.trim(), authors });
  }
  if (payload.data.length && !titles.size) {
    throw new Error('No readable manga records were found. Please retry.');
  }
  return [...titles.values()];
}
