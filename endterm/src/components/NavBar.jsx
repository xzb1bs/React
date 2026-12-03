import { NavLink } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { usePreferences } from '../preferences/usePreferences.js';

function NavBar() {
  const { user, loading, logout } = useAuth();
  const { language, setLanguage, theme, toggleTheme, t } = usePreferences();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  const links = [
    { to: '/', label: t('home'), end: true },
    { to: '/titles', label: t('catalog') },
    { to: '/dashboard', label: t('dashboard') },
    ...(user ? [
      { to: '/plans', label: t('plans') },
      { to: '/profile', label: t('profile') },
    ] : []),
    { to: '/about', label: t('about') },
  ];

  return (
    <header className="app-header">
      <div className="header-inner">
        <NavLink to="/" className="brand" onClick={closeMenu}>
          Anime &amp; Manga Library
        </NavLink>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
        >
          <span className="nav-toggle-icon" aria-hidden="true" />
          <span className="visually-hidden">{menuOpen ? 'Close menu' : 'Open menu'}</span>
        </button>
        <nav className={`nav${menuOpen ? ' is-open' : ''}`} id="primary-navigation" aria-label="Main">
          {links.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
              onClick={closeMenu}
            >
              {label}
            </NavLink>
          ))}
          {!loading && (user ? (
            <button type="button" className="nav-link nav-button" onClick={() => { closeMenu(); logout(); }}>
              {t('signOut')}
            </button>
          ) : (
            <NavLink to="/login" className="nav-link nav-login" onClick={closeMenu}>
              {t('signIn')}
            </NavLink>
          ))}
          <div className="nav-preferences">
            <label className="visually-hidden" htmlFor="language-select">{t('language')}</label>
            <select id="language-select" className="language-select" value={language} onChange={(event) => setLanguage(event.target.value)}>
              <option value="en">EN</option>
              <option value="ru">RU</option>
              <option value="kk">ҚАЗ</option>
            </select>
            <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={theme === 'dark' ? t('themeLight') : t('themeDark')}>
              <span aria-hidden="true">{theme === 'dark' ? '☼' : '☾'}</span>
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default NavBar;
