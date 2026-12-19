import useCatalog from './hooks/useCatalog';
import { getCover, matchCatalog } from './catalog';
import Catalog from './components/Catalog';
import { useEffect, useState } from 'react';
import MangaAdd from './components/MangaAdd';
import MangaList from './components/MangaList';
import MangaSearch from './components/MangaSearch';
import MangaStatus from './components/MangaStatus';
import './css/App.css';

const storageKey = 'mangalist.entries';

function loadSavedManga() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved)) return saved;
  } catch {
    // Start with an empty list if saved browser data cannot be read.
  }
  return [];
}

function App() {
  const catalog = useCatalog();
  const [manga, setManga] = useState(loadSavedManga);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(manga));
    } catch {
      // The list remains usable for this page session if saving is unavailable.
    }
  }, [manga]);

  const searchText = query.trim().toLowerCase();
  const isFiltered = Boolean(searchText || statusFilter);
  // Older saves have only a mal: ID. Quick Add has only a title.
  const displayManga = manga.map(book => {
    const match = matchCatalog(book, catalog.data);
    if (!match) return book;
    return { ...book, mal_id: match.mal_id, image: getCover(match) || book.image };
  });

  const visibleManga = displayManga.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchText) ||
      (item.author || '').toLowerCase().includes(searchText);
    const matchesStatus = !statusFilter || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });
  const entryLabel = manga.length === 1 ? 'entry' : 'entries';
  const count = isFiltered ? `${visibleManga.length} of ${manga.length}` : manga.length;

  const addManga = (title, author, status) => {
    const newManga = { id: crypto.randomUUID(), title, author, status };
    setManga((current) => [...current, newManga]);
    return true;
  };

  const saveBook = (item) => {
    const authorNames = [];
    if (item.authors) {
      for (const author of item.authors) {
        authorNames.push(author.name);
      }
    }
    const author = authorNames.join(' · ');
    const id = 'mal:' + item.mal_id;
    setManga((current) => {
      if (current.some(book => book.id === id || book.mal_id === item.mal_id)) return current;
      const book = {
        id,
        mal_id: item.mal_id,
        title: item.title,
        author,
        status: 'Plan to read',
        image: getCover(item)
      };
      return [...current, book];
    });
  };

  const changeMangaStatus = (id, status) => {
    setManga((current) =>
      current.map((item) => (item.id === id ? { ...item, status } : item))
    );
  };

  const deleteManga = (id) => {
    setManga((current) => current.filter((item) => item.id !== id));
    if (manga.length === 1) {
      setQuery('');
      setStatusFilter('');
    }
  };

  return (
    <div className="app">
      <header className="top-bar">
        <p className="logo">Mangalist</p>
      </header>

      <Catalog catalog={catalog} saved={displayManga} onSave={saveBook} />
      <main className="page-content">
        <aside className="profile">
          <div className="avatar" aria-hidden="true">MR</div>
          <h1>Manga Reader</h1>

          <MangaAdd onAdd={addManga} />
        </aside>

        <section className="list-area" aria-labelledby="list-title">
          <div className="list-heading">
            <h2 id="list-title">My manga</h2>
            <p className="list-count" role="status">{count} {entryLabel}</p>
          </div>
          {manga.length > 0 && (
            <div className="list-filters">
              <MangaSearch query={query} onQueryChange={setQuery} />
              <MangaStatus
                label="Filter by reading status"
                value={statusFilter}
                onChange={setStatusFilter}
                includeAll
              />
            </div>
          )}
          <MangaList
            manga={visibleManga}
            isFiltered={isFiltered}
            onStatusChange={changeMangaStatus}
            onDelete={deleteManga}
          />
        </section>
      </main>
    </div>
  );
}

export default App;
