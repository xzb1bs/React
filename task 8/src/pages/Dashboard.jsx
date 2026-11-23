import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks.js';
import { fetchDashboardCatalog } from '../features/dashboard/dashboardSlice.js';
import {
  selectDashboardError,
  selectDashboardFromCache,
  selectDashboardStats,
  selectDashboardStatus,
} from '../features/dashboard/dashboardSelectors.js';
import { selectCatalogRevision } from '../features/catalog/catalogSelectors.js';

function Dashboard() {
  const dispatch = useAppDispatch();
  const [typeFilter, setTypeFilter] = useState('');
  const stats = useAppSelector((state) => selectDashboardStats(state, typeFilter));
  const status = useAppSelector(selectDashboardStatus);
  const error = useAppSelector(selectDashboardError);
  const isCached = useAppSelector(selectDashboardFromCache);
  const revision = useAppSelector(selectCatalogRevision);

  useEffect(() => {
    dispatch(fetchDashboardCatalog());
  }, [dispatch, revision]);

  if (status === 'idle' || status === 'pending') {
    return (
      <section className="page dashboard-page">
        <p className="state">Loading statistics…</p>
      </section>
    );
  }

  if (status === 'rejected') {
    return (
      <section className="page dashboard-page">
        <p className="state error" role="alert">{error}</p>
        <button
          type="button"
          className="btn secondary"
          onClick={() => dispatch(fetchDashboardCatalog({ force: true }))}
        >
          Try again
        </button>
      </section>
    );
  }

  return (
    <section className="page dashboard-page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p className="muted">Live stats from the catalog</p>
      </div>
      {isCached && <p className="cached-data" role="status">Statistics are based on saved catalog data.</p>}

      <div className="dashboard-filter">
        <label>
          Filter by type
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
            <option value="">All</option>
            <option value="Anime">Anime</option>
            <option value="Manga">Manga</option>
          </select>
        </label>
      </div>

      {stats.total === 0 ? (
        <p className="state empty">There are no titles to summarize yet.</p>
      ) : (
        <>
          <div className="stats-grid">
            <article className="stat-card">
              <h3>Total titles</h3>
              <p className="stat-value">{stats.total}</p>
            </article>
            <article className="stat-card">
              <h3>Average score</h3>
              <p className="stat-value">★ {stats.avgScore.toFixed(2)}</p>
            </article>
            <article className="stat-card">
              <h3>Anime</h3>
              <p className="stat-value">{stats.anime}</p>
            </article>
            <article className="stat-card">
              <h3>Manga</h3>
              <p className="stat-value">{stats.manga}</p>
            </article>
          </div>

          <div className="breakdowns">
            <article className="breakdown-card">
              <h3>By status</h3>
              <ul>
                {Object.entries(stats.byStatus).map(([titleStatus, count]) => (
                  <li key={titleStatus}>
                    <span>{titleStatus}</span>
                    <strong>{count}</strong>
                  </li>
                ))}
              </ul>
            </article>
            <article className="breakdown-card">
              <h3>Top genres</h3>
              <ul>
                {stats.topGenres.map(([genre, count]) => (
                  <li key={genre}>
                    <span>{genre}</span>
                    <strong>{count}</strong>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </>
      )}

      <p className="dashboard-links">
        <Link to="/titles" className="btn primary">Browse all titles</Link>
        {typeFilter && (
          <Link
            to={`/titles?type=${encodeURIComponent(typeFilter)}`}
            className="btn secondary"
          >
            Open filtered list
          </Link>
        )}
      </p>
    </section>
  );
}

export default Dashboard;
