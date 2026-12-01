import { Link } from 'react-router-dom';
import { usePreferences } from '../preferences/usePreferences.js';
import TitleArtwork from './TitleArtwork.jsx';

function ItemCard({ item }) {
  const { t } = usePreferences();
  const statusKey = (item.status || '').toLowerCase();

  return (
    <li className="library-card">
      <Link to={`/titles/${item.id}`} className="card-select">
        <span className={`poster poster-${(item.id % 6) + 1}`}>
          <TitleArtwork item={item} />
          <span className="poster-orbit" aria-hidden="true" />
          <span className="poster-kind">{t(item.type.toLowerCase())}</span>
          <strong>{item.name}</strong>
          <span className="poster-year">{item.year}</span>
        </span>
        <span className="card-content">
          <span className="card-heading">
            <strong>{item.name}</strong>
            <span className={`badge ${statusKey}`}>{t(statusKey)}</span>
          </span>
          <span className="item-meta">{t(item.type.toLowerCase())} · {item.year} · ★ {Number(item.score).toFixed(1)}</span>
          <span className="genre-list">{item.genre}</span>
          <span className="card-description">{item.description}</span>
        </span>
      </Link>
    </li>
  );
}

export default ItemCard;
