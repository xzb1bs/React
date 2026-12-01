import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks.js';
import { fetchDashboardCatalog } from '../features/dashboard/dashboardSlice.js';
import { selectDashboardError, selectDashboardStats, selectDashboardStatus } from '../features/dashboard/dashboardSelectors.js';
import { selectCatalogRevision } from '../features/catalog/catalogSelectors.js';
import { usePreferences } from '../preferences/usePreferences.js';

function Dashboard() {
  const { t } = usePreferences();
  const dispatch = useAppDispatch();
  const stats = useAppSelector((state) => selectDashboardStats(state, ''));
  const status = useAppSelector(selectDashboardStatus);
  const error = useAppSelector(selectDashboardError);
  const revision = useAppSelector(selectCatalogRevision);

  useEffect(() => {
    dispatch(fetchDashboardCatalog());
  }, [dispatch, revision]);

  if (status === 'idle' || status === 'pending') return <section className="page"><p className="state">{t('loading')}</p></section>;
  if (status === 'rejected') return <section className="page"><p className="state error" role="alert">{error}</p><button className="btn secondary" type="button" onClick={() => dispatch(fetchDashboardCatalog({ force: true }))}>{t('retry')}</button></section>;

  const statusLabels = { Planned: t('planned'), Watching: t('watching'), Completed: t('completed'), Dropped: t('dropped') };
  return (
    <section className="page dashboard-page">
      <header className="section-heading">
        <div><span className="eyebrow">{t('dashboardCopy')}</span><h1>{t('dashboardTitle')}</h1></div>
        <Link to="/titles" className="btn secondary">{t('catalog')} <span aria-hidden="true">↗</span></Link>
      </header>
      {stats.total === 0 ? <p className="state empty">{t('noData')}</p> : (
        <>
          <div className="stats-grid">
            <article className="stat-card stat-large"><span className="stat-index">{t('indexCollection')}</span><h3>{t('totalTitles')}</h3><p className="stat-value">{stats.total}<small> {t('titlesUnit')}</small></p></article>
            <article className="stat-card"><span className="stat-index">{t('indexQuality')}</span><h3>{t('averageScore')}</h3><p className="stat-value">★ {stats.avgScore.toFixed(1)}<small> / 10</small></p></article>
            <article className="stat-card"><span className="stat-index">{t('indexAnime')}</span><h3>{t('animeCount')}</h3><p className="stat-value">{stats.anime}</p></article>
            <article className="stat-card"><span className="stat-index">{t('indexManga')}</span><h3>{t('mangaCount')}</h3><p className="stat-value">{stats.manga}</p></article>
          </div>
          <div className="breakdowns">
            <article className="breakdown-card">
              <div className="breakdown-heading"><span className="eyebrow">{t('shelfIndex')} / 01</span><h2>{t('byStatus')}</h2></div>
              <ul>{Object.entries(stats.byStatus).sort((a, b) => b[1] - a[1]).map(([label, count]) => <li key={label}><span>{statusLabels[label] || label}</span><div className="breakdown-meter"><i style={{ width: `${Math.max(4, (count / stats.total) * 100)}%` }} /></div><strong>{count}</strong></li>)}</ul>
            </article>
            <article className="breakdown-card">
              <div className="breakdown-heading"><span className="eyebrow">{t('shelfIndex')} / 02</span><h2>{t('byGenre')}</h2></div>
              <ul>{stats.topGenres.map(([genre, count]) => <li key={genre}><span>{genre}</span><div className="breakdown-meter"><i style={{ width: `${Math.max(4, (count / stats.total) * 100)}%` }} /></div><strong>{count}</strong></li>)}</ul>
            </article>
          </div>
        </>
      )}
    </section>
  );
}

export default Dashboard;
