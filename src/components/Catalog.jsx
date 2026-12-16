import { useState } from 'react';
import '../css/Catalog.css';
import useCatalog from '../hooks/useCatalog';

export default function Catalog({ saved, onSave }) {
  const { data, loading, error, loadManga } = useCatalog();
  const [query, setQuery] = useState('');

  if (loading) return <p role="status"><span className="catalog-spinner" aria-hidden="true" /> Loading manga...</p>;
  if (error) return <p role="alert">{error} <button onClick={loadManga}>Retry</button></p>;
  if (data.length === 0) return <p role="status">No titles were returned.</p>;

  function isSaved(item) {
    const id = 'mal:' + item.mal_id;

    for (const savedBook of saved) {
      if (savedBook.id === id) {
        return true;
      }
    }

    return false;
  }

  const term = query.trim().toLowerCase();
  const matches = data.filter(item => item.title.toLowerCase().includes(term));

  return (
    <>
      <label>
        Filter catalog by title
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} />
      </label>
      <p role="status">{matches.length} of {data.length} titles</p>
      {matches.length === 0 && <p>No matches. Try another title.</p>}
      <ul aria-label="Manga from MyAnimeList">
        {matches.map(item => (
          <li key={item.mal_id}>{item.title} by {item.authors?.map(author => author.name).join(' · ') || 'Author unknown'}
            {isSaved(item)
              ? ' · In my list'
              : <button type="button" onClick={() => onSave(item)}>Plan to read</button>}
          </li>
        ))}
      </ul>
    </>
  );
}
