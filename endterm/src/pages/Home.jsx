import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks.js';
import { fetchDashboardCatalog } from '../features/dashboard/dashboardSlice.js';
import { selectDashboardStats, selectDashboardStatus } from '../features/dashboard/dashboardSelectors.js';
import { selectCatalogRevision } from '../features/catalog/catalogSelectors.js';
import { usePreferences } from '../preferences/usePreferences.js';

function Home() {
  const { t } = usePreferences();
  const dispatch = useAppDispatch();
  const count = useAppSelector((state) => selectDashboardStats(state, '').total);
  const status = useAppSelector(selectDashboardStatus);
  const revision = useAppSelector(selectCatalogRevision);

  useEffect(() => {
    dispatch(fetchDashboardCatalog());
  }, [dispatch, revision]);

  return (
    <section className="page home-page">
      <div className="hero">
        <div className="hero-copy">
          <h1>Anime &amp; Manga Library</h1>
          <p>{t('heroCopy')}</p>
          <div className="hero-actions">
            <Link to="/titles" className="btn primary">{t('exploreCatalog')} <span aria-hidden="true">↗</span></Link>
            <Link to="/dashboard" className="btn secondary">{t('dashboardTitle')}</Link>
            <Link to="/about" className="btn ghost">{t('about')}</Link>
          </div>
          <div className="hero-metrics">
            <span><strong>{status === 'fulfilled' ? count : '100+'}</strong> {t('curatedTitles')}</span>
            <span className="metric-separator" />
            <span><strong>03</strong> {t('languages')}</span>
            <span className="metric-separator" />
            <span><strong>01</strong> {t('personalJourney')}</span>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-card">
            <img className="home-image" src="/allanime.jpg" alt="Collection of anime and manga characters" />
            <strong>{status === 'fulfilled' ? count : '100+'} {t('titlesUnit')}</strong>
            <span>{t('curatedTitles')}</span>
          </div>
          <img className="hero-cloud hero-cloud-one" src="/cloud.png" alt="" aria-hidden="true" />
          <img className="hero-cloud hero-cloud-two" src="/cloud%20(1).png" alt="" aria-hidden="true" />
        </div>
      </div>
      <div className="home-bottom">
        <p>{t('watchWithIntention')} <span>·</span> {t('readAtYourPace')} <span>·</span> {t('rememberJourney')}</p>
        <Link to="/about">{t('theIdea')} <span aria-hidden="true">→</span></Link>
      </div>
      <section className="home-feature-row" aria-label="How the library works">
        <article><span className="feature-number">01</span><h2>{t('featureDiscover')}</h2><p>{t('featureDiscoverCopy')}</p></article>
        <article><span className="feature-number">02</span><h2>{t('featureRhythm')}</h2><p>{t('featureRhythmCopy')}</p></article>
        <article><span className="feature-number">03</span><h2>{t('featureFinish')}</h2><p>{t('featureFinishCopy')}</p></article>
      </section>
    </section>
  );
}

export default Home;
