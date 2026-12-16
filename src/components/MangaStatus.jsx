import '../css/MangaStatus.css';

const statuses = ['Reading', 'Completed', 'Plan to read'];

function MangaStatus({ id, label, value, onChange, includeAll = false }) {
  return (
    <select
      id={id}
      className="manga-status"
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {includeAll && <option value="">All statuses</option>}
      {statuses.map((status) => (
        <option key={status} value={status}>{status}</option>
      ))}
    </select>
  );
}

export default MangaStatus;
