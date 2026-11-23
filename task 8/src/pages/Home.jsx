import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks.js';
import { fetchDashboardCatalog } from '../features/dashboard/dashboardSlice.js';
import {
  selectDashboardError,
  selectDashboardStats,
  selectDashboardStatus,
} from '../features/dashboard/dashboardSelectors.js';
import { selectCatalogRevision } from '../features/catalog/catalogSelectors.js';

function Home() {
  const dispatch = useAppDispatch();
  const count = useAppSelector((state) => selectDashboardStats(state, '').total);
  const status = useAppSelector(selectDashboardStatus);
  const error = useAppSelector(selectDashboardError);
  const revision = useAppSelector(selectCatalogRevision);
  const loading = status === 'idle' || status === 'pending';

  useEffect(() => {
    dispatch(fetchDashboardCatalog());
  }, [dispatch, revision]);

  return (
    <section className="page home-page">
      <div className="hero">
        <div className="hero-text">
          <h1>Anime &amp; Manga Library</h1>
          <p>
            Browse a curated catalog of anime and manga, track your watch status,
            filter by type and status, and explore detailed title information —
            all with client-side routing and a responsive interface.
          </p>
          <div className="hero-actions">
            <Link to="/titles" className="btn primary">Browse Titles</Link>
            <Link to="/dashboard" className="btn secondary">View Dashboard</Link>
            <Link to="/about" className="btn ghost">About</Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-card">
            <img
              src="/allanime.jpg"
              alt="Collection of anime and manga"
              className="home-image"
            />
            <strong>
              {loading ? 'Loading catalog…' : error ? 'Catalog unavailable' : `${count} titles`}
            </strong>
            {error && (
              <>
                <span className="home-error" role="alert">{error}</span>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => dispatch(fetchDashboardCatalog({ force: true }))}
                >
                  Retry
                </button>
              </>
            )}
            <span>Search · Filter · Paginate</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Home;