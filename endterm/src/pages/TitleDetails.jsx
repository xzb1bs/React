import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks.js';
import { clearMutationError, deleteCatalogItem, fetchCatalogDetails, updateCatalogItem } from '../features/catalog/catalogSlice.js';
import { selectCatalogDetails, selectCatalogMutation, selectCatalogRevision } from '../features/catalog/catalogSelectors.js';
import { usePreferences } from '../preferences/usePreferences.js';
import TitleArtwork from '../components/TitleArtwork.jsx';

function getTitleDraft(item) {
  return {
    name: item.name || '', type: item.type || 'Anime', year: String(item.year ?? ''),
    score: String(item.score ?? ''), episodes: String(item.episodes ?? ''),
    genre: item.genre || '', status: item.status || 'Planned', description: item.description || '',
  };
}

function TitleDetails() {
  const { t } = usePreferences();
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [isEditing, setIsEditing] = useState(false);
  const [draftState, setDraftState] = useState({ source: null, values: null });
  const invalidId = !id || Number.isNaN(Number(id));
  const details = useAppSelector((state) => selectCatalogDetails(state, id));
  const mutation = useAppSelector(selectCatalogMutation);
  const revision = useAppSelector(selectCatalogRevision);
  const { item } = details;
  const draft = draftState.source === item ? draftState.values : item ? getTitleDraft(item) : null;

  useEffect(() => {
    if (!invalidId) dispatch(fetchCatalogDetails(Number(id)));
  }, [dispatch, id, invalidId, revision]);

  function updateDraft(event) {
    const { name, value } = event.target;
    setDraftState({ source: item, values: { ...draft, [name]: value } });
  }

  async function saveChanges(event) {
    event.preventDefault();
    dispatch(clearMutationError());
    const result = await dispatch(updateCatalogItem({
      id: Number(id),
      changes: { ...draft, year: Number(draft.year), score: Number(draft.score), episodes: Number(draft.episodes) || 0 },
    }));
    if (updateCatalogItem.fulfilled.match(result)) setIsEditing(false);
  }

  async function removeTitle() {
    if (!window.confirm(`Delete "${item.name}" from the catalog?`)) return;
    dispatch(clearMutationError());
    const result = await dispatch(deleteCatalogItem(Number(id)));
    if (deleteCatalogItem.fulfilled.match(result)) navigate('/titles');
  }

  if (invalidId) return <section className="page"><p className="state error" role="alert">Invalid title ID</p><Link className="btn primary" to="/titles">{t('backToCatalog')}</Link></section>;
  if (details.status === 'idle' || details.status === 'pending') return <section className="page"><p className="state">{t('loading')}</p></section>;
  if (details.status === 'rejected' || !item) return <section className="page"><p className="state error" role="alert">{details.error || 'Title not found'}</p><Link className="btn primary" to="/titles">{t('backToCatalog')}</Link></section>;

  const statusKey = (item.status || '').toLowerCase();
  const externalUrl = item.type === 'Anime'
    ? item.trailerUrl || `https://www.youtube.com/results?search_query=${encodeURIComponent(`${item.name} official anime trailer`)}`
    : item.mangaUrl || `https://myanimelist.net/manga.php?q=${encodeURIComponent(item.name)}`;

  return (
    <section className="page details-page">
      <div className="details-actions top">
        <Link to="/titles" className="back-link">← {t('backToCatalog')}</Link>
        <div className="detail-admin-actions">
          {!isEditing && <button type="button" className="text-button" onClick={() => setIsEditing(true)}>{t('edit')}</button>}
          {!isEditing && <button type="button" className="text-button danger-text" onClick={removeTitle} disabled={mutation.status === 'pending'}>{t('delete')}</button>}
        </div>
      </div>
      <article className="details-card">
        {mutation.error && <p className="action-error" role="alert">{mutation.error}</p>}
        {isEditing && draft ? (
          <form className="profile-form title-editor" onSubmit={saveChanges}>
            <label>{t('title')}<input name="name" value={draft.name} onChange={updateDraft} required maxLength={120} /></label>
            <label>{t('format')}<select name="type" value={draft.type} onChange={updateDraft}><option>Anime</option><option>Manga</option></select></label>
            <label>{t('year')}<input name="year" type="number" min="1" max="9999" value={draft.year} onChange={updateDraft} required /></label>
            <label>{t('rating')}<input name="score" type="number" min="0" max="10" step="0.1" value={draft.score} onChange={updateDraft} required /></label>
            <label>{t('episodesChapters')}<input name="episodes" type="number" min="0" value={draft.episodes} onChange={updateDraft} required /></label>
            <label>{t('status')}<select name="status" value={draft.status} onChange={updateDraft}><option>Planned</option><option>Watching</option><option>Completed</option><option>Dropped</option></select></label>
            <label>{t('genre')}<input name="genre" value={draft.genre} onChange={updateDraft} maxLength={100} /></label>
            <label className="full">{t('synopsis')}<textarea name="description" value={draft.description} onChange={updateDraft} maxLength={1000} rows="4" /></label>
            <div className="profile-actions"><button type="submit" className="btn primary" disabled={mutation.status === 'pending'}>{t('save')}</button><button type="button" className="btn secondary" onClick={() => setIsEditing(false)}>{t('cancel')}</button></div>
          </form>
        ) : (
          <>
            <div className={`detail-poster poster-${(item.id % 6) + 1}`}>
              <TitleArtwork item={item} variant="cover" />
              <span className="detail-overline">{item.type === 'Anime' ? t('animatedStory') : t('printedStory')} · {item.year}</span>
              <h1>{item.name}</h1>
              <span className="detail-poster-bottom">ANIME &amp; MANGA LIBRARY / {String(item.id).padStart(3, '0')}</span>
            </div>
            <div className="detail-body">
              <header className="details-header">
                <div><span className="eyebrow">{t('details')}</span><h2>{item.name}</h2></div>
                <span className={`badge ${statusKey}`}>{t(statusKey)}</span>
              </header>
              <dl className="details-grid">
                <div><dt>{t('format')}</dt><dd>{t(item.type.toLowerCase())}</dd></div>
                <div><dt>{t('year')}</dt><dd>{item.year}</dd></div>
                <div><dt>{t('rating')}</dt><dd>★ {Number(item.score).toFixed(1)} / 10</dd></div>
                <div><dt>{t('episodesChapters')}</dt><dd>{Number(item.episodes).toLocaleString()}</dd></div>
                <div className="full"><dt>{t('genre')}</dt><dd>{item.genre}</dd></div>
                <div className="full"><dt>Synopsis</dt><dd>{item.description}</dd></div>
              </dl>
              <div className="detail-cta-row">
                <a className="external-card" href={externalUrl} target="_blank" rel="noreferrer">
                  <span className="external-icon" aria-hidden="true">{item.type === 'Anime' ? '▶' : '↗'}</span>
                  <span><strong>{item.type === 'Anime' ? t('trailer') : t('mangaLink')}</strong><small>{t('externalNote')}</small></span>
                  <span className="external-arrow" aria-hidden="true">↗</span>
                </a>
                <Link to={`/plans?title=${item.id}`} className="btn primary">{t('startPlan')} <span aria-hidden="true">→</span></Link>
              </div>
            </div>
          </>
        )}
      </article>
    </section>
  );
}

export default TitleDetails;
