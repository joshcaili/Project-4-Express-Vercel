import Catalog from './components/Catalog';
import { useEffect, useState } from 'react';
import MangaAdd from './components/MangaAdd';
import MangaList from './components/MangaList';
import MangaSearch from './components/MangaSearch';
import MangaStatus from './components/MangaStatus';
import './css/App.css';

const storageKey = 'mangalist.entries';
const startingManga = [
  {
    id: 'naruto-placeholder',
    title: 'Naruto',
    author: 'Masashi Kishimoto',
    image: '/img/naruto.jpg',
    status: 'Reading',
  },
];

function loadManga() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved) && saved.every((item) =>
      typeof item.id === 'string' &&
      typeof item.title === 'string' &&
      typeof item.author === 'string' &&
      typeof item.status === 'string'
    )) {
      return saved;
    }
  } catch {
    // Use the starter list if saved data is unreadable or storage is unavailable.
  }
  return startingManga;
}

function App() {
  const [manga, setManga] = useState(loadManga);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(manga));
    } catch {
      // The list can still be edited while this page is open.
    }
  }, [manga]);

  const searchText = query.trim().toLowerCase();
  const isFiltered = Boolean(searchText || statusFilter);
  const visibleManga = manga.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchText) ||
      item.author.toLowerCase().includes(searchText);
    const matchesStatus = !statusFilter || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });
  const entryLabel = manga.length === 1 ? 'entry' : 'entries';
  const count = isFiltered ? `${visibleManga.length} of ${manga.length}` : manga.length;

  const addManga = (title, author, status) => {
    const newManga = { id: crypto.randomUUID(), title, author, status };
    setManga((current) => [...current, newManga]);
  };

  const saveBook = (item) => {
    const id = 'mal:' + item.mal_id;

    const authorNames = [];
    if (item.authors) {
      for (const author of item.authors) {
        authorNames.push(author.name);
      }
    }
    const author = authorNames.join(' · ');
    const newBook = { id, title: item.title, author, status: 'Plan to read' };

    setManga((current) => {
      for (const savedBook of current) {
        if (savedBook.id === id) {
          return current;
        }
      }

      return [...current, newBook];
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

      <Catalog saved={manga} onSave={saveBook} />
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
