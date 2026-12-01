import { Outlet } from 'react-router-dom';
import NavBar from './NavBar';
import { useAuth } from '../auth/useAuth';
import { usePreferences } from '../preferences/usePreferences.js';
import PwaStatus from './PwaStatus';

function RootLayout() {
  const { authError, clearAuthError } = useAuth();
  const { t } = usePreferences();

  return (
    <div className="app">
      <NavBar />
      <PwaStatus />
      {authError && (
        <div className="auth-error" role="alert">
          <span>{authError}</span>
          <button type="button" onClick={clearAuthError} aria-label="Dismiss error">×</button>
        </div>
      )}
      <main className="page-main">
        <Outlet />
      </main>
      <footer className="app-footer">
        <span>Anime &amp; Manga Library</span>
        <span className="footer-note">{t('footer')}</span>
      </footer>
    </div>
  );
}

export default RootLayout;
