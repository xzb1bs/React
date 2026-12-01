import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks.js';
import { clearMutationError, createCatalogItem } from '../features/catalog/catalogSlice.js';
import { selectCatalogMutation } from '../features/catalog/catalogSelectors.js';
import { seedItems } from '../fake-api/catalogSeed.js';
import { useCatalog } from '../hooks/useCatalog.js';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { usePreferences } from '../preferences/usePreferences.js';
import ItemCard from '../components/ItemCard.jsx';

const EMPTY_TITLE = {
  name: '', type: 'Anime', year: '', score: '', episodes: '', genre: '', status: 'Planned', description: '',
};
const genres = [...new Set(seedItems.flatMap((item) => item.genre.split(', ')))].sort();

function TitlesList() {
  const { t } = usePreferences();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState(EMPTY_TITLE);
  const dispatch = useAppDispatch();
  const mutation = useAppSelector(selectCatalogMutation);
  const search = searchParams.get('search') || '';
  const debouncedSearch = useDebouncedValue(search, 250);
  const status = searchParams.get('status') || '';
  const type = searchParams.get('type') || '';
  const genre = searchParams.get('genre') || '';
  const minScore = searchParams.get('minScore') || '';
  const yearFrom = searchParams.get('yearFrom') || '';
  const yearTo = searchParams.get('yearTo') || '';
  const sort = searchParams.get('sort') || 'name';
  const order = searchParams.get('order') || 'asc';
  const pageValue = Number(searchParams.get('page') || '1');
  const page = Number.isFinite(pageValue) && pageValue > 0 ? Math.floor(pageValue) : 1;
  const rawLimit = searchParams.get('limit') || '12';
  const limit = rawLimit === 'all' ? 'all' : Math.max(1, Number(rawLimit) || 12);

  const query = useMemo(() => {
    const params = new URLSearchParams({
      search: debouncedSearch,
      status,
      type,
      genre,
      minScore,
      yearFrom,
      yearTo,
      sort,
      order,
      page: String(page),
      limit: String(limit),
    });
    return `?${params.toString()}`;
  }, [debouncedSearch, status, type, genre, minScore, yearFrom, yearTo, sort, order, page, limit]);
  const { list, items, reload } = useCatalog(query);

  function updateParams(updates) {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === '' || value == null) next.delete(key);
      else next.set(key, String(value));
    });
    if (!Object.prototype.hasOwnProperty.call(updates, 'page')) next.delete('page');
    setSearchParams(next);
  }

  function updateNewTitle(event) {
    const { name, value } = event.target;
    setNewTitle((current) => ({ ...current, [name]: value }));
  }

  async function handleCreate(event) {
    event.preventDefault();
    dispatch(clearMutationError());
    const result = await dispatch(createCatalogItem({
      ...newTitle,
      year: Number(newTitle.year),
      score: Number(newTitle.score),
      episodes: Number(newTitle.episodes) || 0,
    }));
    if (createCatalogItem.fulfilled.match(result)) {
      setNewTitle(EMPTY_TITLE);
      setIsCreating(false);
    }
  }

  const loading = list.status === 'idle' || list.status === 'pending';

  return (
    <section className="page titles-page">
      <header className="section-heading">
        <div><span className="eyebrow">{t('catalogKicker')}</span><h1>{t('catalogTitle')}</h1><p>{t('catalogCopy')}</p></div>
        <button type="button" className="btn secondary add-title-btn" onClick={() => { dispatch(clearMutationError()); setIsCreating((open) => !open); }}>
          {isCreating ? t('cancel') : `＋ ${t('addTitle')}`}
        </button>
      </header>

      {mutation.error && <p className="state error" role="alert">{mutation.error}</p>}
      {isCreating && (
        <form className="profile-form title-editor" onSubmit={handleCreate}>
          <label>{t('title')}<input name="name" value={newTitle.name} onChange={updateNewTitle} required maxLength={120} /></label>
          <label>{t('format')}<select name="type" value={newTitle.type} onChange={updateNewTitle}><option>Anime</option><option>Manga</option></select></label>
          <label>{t('year')}<input name="year" type="number" min="1" max="9999" value={newTitle.year} onChange={updateNewTitle} required /></label>
          <label>{t('rating')}<input name="score" type="number" min="0" max="10" step="0.1" value={newTitle.score} onChange={updateNewTitle} required /></label>
          <label>{t('episodesChapters')}<input name="episodes" type="number" min="0" value={newTitle.episodes} onChange={updateNewTitle} required /></label>
          <label>{t('status')}<select name="status" value={newTitle.status} onChange={updateNewTitle}><option>Planned</option><option>Watching</option><option>Completed</option><option>Dropped</option></select></label>
          <label>{t('genre')}<input name="genre" value={newTitle.genre} onChange={updateNewTitle} maxLength={100} /></label>
          <label className="full">{t('synopsis')}<textarea name="description" value={newTitle.description} onChange={updateNewTitle} maxLength={1000} rows="3" /></label>
          <button type="submit" className="btn primary" disabled={mutation.status === 'pending'}>{mutation.status === 'pending' ? t('loading') : t('save')}</button>
        </form>
      )}

      <div className="catalog-layout">
        <aside className="filter-panel">
          <label className="search-field">
            <span className="visually-hidden">{t('search')}</span>
            <span className="search-glyph" aria-hidden="true">⌕</span>
            <input type="search" value={search} onChange={(event) => updateParams({ search: event.target.value })} placeholder={t('search')} />
          </label>
          <div className="filter-panel-title"><span>{t('refineShelf')}</span><button type="button" onClick={() => setSearchParams({})}>{t('reset')}</button></div>
          <label>{t('format')}<select value={type} onChange={(event) => updateParams({ type: event.target.value })}><option value="">{t('all')}</option><option value="Anime">{t('anime')}</option><option value="Manga">{t('manga')}</option></select></label>
          <label>{t('status')}<select value={status} onChange={(event) => updateParams({ status: event.target.value })}><option value="">{t('all')}</option><option value="Planned">{t('planned')}</option><option value="Watching">{t('watching')}</option><option value="Completed">{t('completed')}</option><option value="Dropped">{t('dropped')}</option></select></label>
          <label>{t('genre')}<select value={genre} onChange={(event) => updateParams({ genre: event.target.value })}><option value="">{t('all')}</option>{genres.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
          <label>{t('score')}<select value={minScore} onChange={(event) => updateParams({ minScore: event.target.value })}><option value="">{t('all')}</option><option value="7">7+</option><option value="8">8+</option><option value="9">9+</option></select></label>
          <div className="year-filters"><label>{t('yearFrom')}<input type="number" min="1960" max="2030" value={yearFrom} onChange={(event) => updateParams({ yearFrom: event.target.value })} placeholder="1960" /></label><label>{t('yearTo')}<input type="number" min="1960" max="2030" value={yearTo} onChange={(event) => updateParams({ yearTo: event.target.value })} placeholder="2026" /></label></div>
          <label>{t('sortBy')}<select value={`${sort}:${order}`} onChange={(event) => { const [nextSort, nextOrder] = event.target.value.split(':'); updateParams({ sort: nextSort, order: nextOrder }); }}><option value="name:asc">{t('titleAZ')}</option><option value="year:desc">{t('newest')}</option><option value="score:desc">{t('topRated')}</option><option value="episodes:desc">{t('episodesChapters')}</option></select></label>
        </aside>
        <div className="catalog-results">
          <div className="results-toolbar"><span>{loading ? t('loading') : <><strong>{list.total}</strong> {t('results')}</>}</span><span className="results-note">01 — 100 / {t('catalogIndex')}</span></div>
          {loading && <p className="state">{t('loading')}</p>}
          {list.status === 'rejected' && <div className="state error" role="alert">{list.error}<button type="button" className="btn secondary" onClick={reload}>{t('retry')}</button></div>}
          {!loading && list.status === 'fulfilled' && items.length === 0 && <p className="state empty">{t('noResults')}</p>}
          {!loading && items.length > 0 && <ul className="card-grid">{items.map((item) => <ItemCard key={item.id} item={item} />)}</ul>}
          {list.status !== 'rejected' && list.totalPages > 1 && (
            <nav className="pagination" aria-label="Catalog pages">
              <button type="button" className="btn secondary" disabled={page <= 1} onClick={() => updateParams({ page: page - 1 })}>{t('previous')}</button>
              <span>{t('page')} {page} {t('of')} {list.totalPages}</span>
              <button type="button" className="btn secondary" disabled={page >= list.totalPages} onClick={() => updateParams({ page: page + 1 })}>{t('next')}</button>
              <label className="page-size"><span>{t('perPage')}</span><select value={String(limit)} onChange={(event) => updateParams({ limit: event.target.value })}><option value="12">12</option><option value="24">24</option><option value="48">48</option><option value="all">{t('all')}</option></select></label>
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}

export default TitlesList;
