import MangaCard from './MangaCard';
import '../css/MangaList.css';

function MangaList({ manga, isFiltered, onStatusChange, onDelete }) {
  if (manga.length === 0) {
    return <p>{isFiltered ? 'No manga match your filters.' : 'No manga to show.'}</p>;
  }

  return (
    <ul className="manga-list" aria-label="Manga list">
      {manga.map((item) => (
        <MangaCard
          key={item.id}
          manga={item}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}

export default MangaList;
