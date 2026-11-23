import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks.js';
import {
  clearMutationError,
  deleteCatalogItem,
  fetchCatalogDetails,
  updateCatalogItem,
} from '../features/catalog/catalogSlice.js';
import {
  selectCatalogDetails,
  selectCatalogMutation,
  selectCatalogRevision,
} from '../features/catalog/catalogSelectors.js';

function getTitleDraft(item) {
  return {
    name: item.name || '',
    type: item.type || 'Anime',
    year: String(item.year ?? ''),
    score: String(item.score ?? ''),
    episodes: String(item.episodes ?? ''),
    genre: item.genre || '',
    status: item.status || 'Planned',
    description: item.description || '',
  };
}

function TitleDetails() {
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
  const draft = draftState.source === item
    ? draftState.values
    : item ? getTitleDraft(item) : null;

  useEffect(() => {
    if (!invalidId) dispatch(fetchCatalogDetails(Number(id)));
  }, [dispatch, id, invalidId, revision]);

  function updateDraft(event) {
    const { name, value } = event.target;
    setDraftState({
      source: item,
      values: { ...draft, [name]: value },
    });
  }

  async function saveChanges(event) {
    event.preventDefault();
    dispatch(clearMutationError());
    const result = await dispatch(updateCatalogItem({
      id: Number(id),
      changes: {
        ...draft,
        year: Number(draft.year),
        score: Number(draft.score),
        episodes: Number(draft.episodes) || 0,
      },
    }));
    if (updateCatalogItem.fulfilled.match(result)) setIsEditing(false);
  }

  async function removeTitle() {
    if (!window.confirm(`Delete "${item.name}" from the catalog?`)) return;
    dispatch(clearMutationError());
    const result = await dispatch(deleteCatalogItem(Number(id)));
    if (deleteCatalogItem.fulfilled.match(result)) navigate('/titles');
  }

  function cancelEditing() {
    setDraftState({ source: item, values: getTitleDraft(item) });
    setIsEditing(false);
  }

  if (invalidId) {
    return (
      <section className="page details-page">
        <p className="state error" role="alert">Invalid title ID</p>
        <div className="details-actions">
          <button type="button" className="btn secondary" onClick={() => navigate(-1)}>
            Back
          </button>
          <Link to="/titles" className="btn primary">All Titles</Link>
        </div>
      </section>
    );
  }

  if (details.status === 'idle' || details.status === 'pending') {
    return (
      <section className="page details-page">
        <p className="state">Loading title…</p>
      </section>
    );
  }

  if (details.status === 'rejected' || !item) {
    return (
      <section className="page details-page">
        <p className="state error" role="alert">{details.error || 'Title not found'}</p>
        <button
          type="button"
          className="btn secondary"
          onClick={() => dispatch(fetchCatalogDetails(Number(id)))}
        >
          Try again
        </button>
        <div className="details-actions">
          <button type="button" className="btn secondary" onClick={() => navigate(-1)}>
            Back
          </button>
          <Link to="/titles" className="btn primary">All Titles</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page details-page">
      <div className="details-actions top">
        <button type="button" className="btn secondary" onClick={() => navigate(-1)}>
          Back
        </button>
        <Link to="/titles" className="btn ghost">All Titles</Link>
        {!isEditing && (
          <>
            <button type="button" className="btn secondary" onClick={() => setIsEditing(true)}>
              Edit title
            </button>
            <button
              type="button"
              className="btn secondary"
              onClick={removeTitle}
              disabled={mutation.status === 'pending'}
            >
              Delete title
            </button>
          </>
        )}
      </div>

      <article className="details-card">
        {item.fromCache && <p className="cached-data" role="status">Showing saved title details from this device.</p>}
        {mutation.error && <p className="action-error" role="alert">{mutation.error}</p>}
        {isEditing && draft ? (
          <form className="profile-form title-editor" onSubmit={saveChanges}>
            <label>
              Title
              <input name="name" value={draft.name} onChange={updateDraft} required maxLength={120} />
            </label>
            <label>
              Type
              <select name="type" value={draft.type} onChange={updateDraft}>
                <option>Anime</option>
                <option>Manga</option>
              </select>
            </label>
            <label>
              Year
              <input name="year" type="number" min="1" max="9999" value={draft.year} onChange={updateDraft} required />
            </label>
            <label>
              Score
              <input name="score" type="number" min="0" max="10" step="0.01" value={draft.score} onChange={updateDraft} required />
            </label>
            <label>
              Episodes / Chapters
              <input name="episodes" type="number" min="0" value={draft.episodes} onChange={updateDraft} />
            </label>
            <label>
              Status
              <select name="status" value={draft.status} onChange={updateDraft}>
                <option>Planned</option>
                <option>Watching</option>
                <option>Completed</option>
                <option>Dropped</option>
              </select>
            </label>
            <label>
              Genre
              <input name="genre" value={draft.genre} onChange={updateDraft} maxLength={100} />
            </label>
            <label className="full">
              Description
              <textarea name="description" value={draft.description} onChange={updateDraft} maxLength={1000} rows="3" />
            </label>
            <div className="profile-actions">
              <button type="submit" className="btn primary" disabled={mutation.status === 'pending'}>
                {mutation.status === 'pending' ? 'Saving…' : 'Save changes'}
              </button>
              <button type="button" className="btn secondary" onClick={cancelEditing}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <header className="details-header">
              <h1>{item.name}</h1>
              <span className={`badge ${(item.status || '').toLowerCase()}`}>
                {item.status}
              </span>
            </header>

            <dl className="details-grid">
              <div><dt>Type</dt><dd>{item.type}</dd></div>
              <div><dt>Year</dt><dd>{item.year}</dd></div>
              <div><dt>Score</dt><dd>★ {Number(item.score).toFixed(1)}</dd></div>
              <div><dt>Episodes / Chapters</dt><dd>{item.episodes || '—'}</dd></div>
              <div><dt>Genre</dt><dd>{item.genre || '—'}</dd></div>
              <div><dt>Status</dt><dd>{item.status}</dd></div>
              <div className="full">
                <dt>Description</dt>
                <dd>{item.description || 'No description.'}</dd>
              </div>
              <div><dt>ID</dt><dd>{item.id}</dd></div>
            </dl>
          </>
        )}
      </article>
    </section>
  );
}

export default TitleDetails;
