import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks.js';
import {
  clearMutationError,
  createCatalogItem,
  fetchCatalogList,
} from '../features/catalog/catalogSlice.js';
import {
  selectCatalogItems,
  selectCatalogList,
  selectCatalogMutation,
  selectCatalogRevision,
} from '../features/catalog/catalogSelectors.js';
import ItemCard from '../components/ItemCard';
import SearchBar from '../components/SearchBar';
import Filters from '../components/Filters';
import SortControls from '../components/SortControls';
import Pagination from '../components/Pagination';

const EMPTY_TITLE = {
  name: '',
  type: 'Anime',
  year: '',
  score: '',
  episodes: '',
  genre: '',
  status: 'Planned',
  description: '',
};

function TitlesList() {
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState(EMPTY_TITLE);

  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';
  const type = searchParams.get('type') || '';
  const sort = searchParams.get('sort') || 'name';
  const order = searchParams.get('order') || 'asc';
  const parsedPage = Number(searchParams.get('page') || '1');
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? Math.floor(parsedPage) : 1;
  const rawLimit = searchParams.get('limit') || '12';
  const parsedLimit = Number(rawLimit);
  const limit = rawLimit === 'all'
    ? 'all'
    : Number.isFinite(parsedLimit) && parsedLimit > 0
      ? parsedLimit
      : 12;

  const query = useMemo(() => {
    const params = new URLSearchParams({
      search,
      status,
      type,
      sort,
      order,
      page: String(page),
      limit: rawLimit,
    });
    return `?${params.toString()}`;
  }, [search, status, type, sort, order, page, rawLimit]);

  const list = useAppSelector((state) => selectCatalogList(state, query));
  const items = useAppSelector((state) => selectCatalogItems(state, query));
  const mutation = useAppSelector(selectCatalogMutation);
  const revision = useAppSelector(selectCatalogRevision);

  useEffect(() => {
    dispatch(fetchCatalogList({ query }));
  }, [dispatch, query, revision]);

  const updateParams = useCallback((updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === '' || value == null) next.delete(key);
      else next.set(key, String(value));
    });
    if (!('page' in updates)) next.set('page', '1');
    setSearchParams(next);
  }, [searchParams, setSearchParams]);

  const handleSearchChange = useCallback((value) => {
    updateParams({ search: value });
  }, [updateParams]);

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
      <div className="page-header">
        <h1>Titles</h1>
        <p className="muted">
          {list.total} title{list.total === 1 ? '' : 's'} · filters synced to URL
        </p>
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            dispatch(clearMutationError());
            setIsCreating((open) => !open);
          }}
        >
          {isCreating ? 'Cancel' : 'Add title'}
        </button>
      </div>

      {mutation.error && <p className="state error" role="alert">{mutation.error}</p>}

      {isCreating && (
        <form className="profile-form title-editor" onSubmit={handleCreate}>
          <label>
            Title
            <input name="name" value={newTitle.name} onChange={updateNewTitle} required maxLength={120} />
          </label>
          <label>
            Type
            <select name="type" value={newTitle.type} onChange={updateNewTitle}>
              <option>Anime</option>
              <option>Manga</option>
            </select>
          </label>
          <label>
            Year
            <input name="year" type="number" min="1" max="9999" value={newTitle.year} onChange={updateNewTitle} required />
          </label>
          <label>
            Score
            <input name="score" type="number" min="0" max="10" step="0.01" value={newTitle.score} onChange={updateNewTitle} required />
          </label>
          <label>
            Episodes / Chapters
            <input name="episodes" type="number" min="0" value={newTitle.episodes} onChange={updateNewTitle} />
          </label>
          <label>
            Status
            <select name="status" value={newTitle.status} onChange={updateNewTitle}>
              <option>Planned</option>
              <option>Watching</option>
              <option>Completed</option>
              <option>Dropped</option>
            </select>
          </label>
          <label>
            Genre
            <input name="genre" value={newTitle.genre} onChange={updateNewTitle} maxLength={100} />
          </label>
          <label className="full">
            Description
            <textarea name="description" value={newTitle.description} onChange={updateNewTitle} maxLength={1000} rows="3" />
          </label>
          <div className="profile-actions">
            <button type="submit" className="btn primary" disabled={mutation.status === 'pending'}>
              {mutation.status === 'pending' ? 'Saving…' : 'Create title'}
            </button>
          </div>
        </form>
      )}

      {list.fromCache && <p className="cached-data" role="status">Showing saved catalog data from this device.</p>}

      <div className="library-layout">
        <aside className="sidebar tools">
          <SearchBar value={search} onChange={handleSearchChange} />
          <Filters
            status={status}
            type={type}
            onStatusChange={(value) => updateParams({ status: value })}
            onTypeChange={(value) => updateParams({ type: value })}
          />
          <SortControls
            sort={sort}
            order={order}
            onSortChange={(value) => updateParams({ sort: value })}
            onOrderChange={(value) => updateParams({ order: value })}
          />
        </aside>

        <div className="list-area">
          {loading && <p className="state">Loading titles…</p>}
          {list.status === 'rejected' && (
            <div>
              <p className="state error" role="alert">{list.error}</p>
              <button
                type="button"
                className="btn secondary"
                onClick={() => dispatch(fetchCatalogList({ query, force: true }))}
              >
                Try again
              </button>
            </div>
          )}
          {!loading && list.status === 'fulfilled' && items.length === 0 && (
            <p className="state empty">No titles match your filters.</p>
          )}
          {!loading && list.status === 'fulfilled' && items.length > 0 && (
            <ul className="card-grid">
              {items.map((item) => <ItemCard key={item.id} item={item} />)}
            </ul>
          )}
          {list.status !== 'rejected' && (
            <Pagination
              page={page}
              totalPages={list.totalPages}
              limit={limit}
              onPageChange={(nextPage) => updateParams({ page: nextPage })}
              onLimitChange={(nextLimit) => updateParams({ limit: nextLimit, page: 1 })}
            />
          )}
        </div>
      </div>
    </section>
  );
}

export default TitlesList;
