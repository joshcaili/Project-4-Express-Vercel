import MangaDelete from './MangaDelete';
import MangaStatus from './MangaStatus';
import '../css/MangaCard.css';

function MangaCard({ manga, onStatusChange, onDelete }) {
  return (
    <li className="manga-card">
      <div className="cover">
        {manga.image ? (
          <img src={manga.image} alt="" />
        ) : (
          <p aria-hidden="true">{manga.title}</p>
        )}
      </div>
      <div className="manga-info">
        <h3>{manga.title}</h3>
        {manga.author && <p>{manga.author}</p>}
        <MangaStatus
          label={`Reading status for ${manga.title}`}
          value={manga.status}
          onChange={(status) => onStatusChange(manga.id, status)}
        />
      </div>
      <MangaDelete id={manga.id} title={manga.title} onDelete={onDelete} />
    </li>
  );
}

export default MangaCard;
