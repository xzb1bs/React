import { Link } from 'react-router-dom';
import { usePreferences } from '../preferences/usePreferences.js';

function NotFound() {
  const { t } = usePreferences();
  return (
    <section className="page not-found-page">
      <h1>404</h1>
      <p>{t('notFound')}</p>
      <Link to="/" className="btn primary">{t('goHome')}</Link>
    </section>
  );
}

export default NotFound;