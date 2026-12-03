import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { usePreferences } from '../preferences/usePreferences.js';

function Login() {
  const { t } = usePreferences();
  const { login, googleLogin, continueAsGuest, loading, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const destination = `${location.state?.from?.pathname || '/plans'}${location.state?.from?.search || ''}`;

  useEffect(() => {
    if (!loading && user) navigate(destination, { replace: true });
  }, [destination, loading, navigate, user]);

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    await login(email.trim(), password);
    setPending(false);
  }

  async function handleGoogleLogin() {
    setPending(true);
    await googleLogin();
    setPending(false);
  }

  function handleGuest() {
    continueAsGuest();
    navigate(destination, { replace: true });
  }

  return (
    <section className="page auth-page">
      <div className="auth-art"><span>FIELD NOTES / 02</span><strong>Every story<br />leaves a trace.</strong><i>✳</i></div>
      <div className="login-card auth-card">
        <span className="eyebrow">{t('signIn')}</span>
        <h1>{t('loginTitle')}</h1>
        <p className="muted">{t('loginCopy')}</p>
        <form className="login-form" onSubmit={handleSubmit}>
          <label>{t('email')}<input type="email" name="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></label>
          <label>{t('password')}<input type="password" name="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          <button type="submit" className="btn primary full-width" disabled={pending || loading}>{pending ? t('loading') : t('signInAction')} <span aria-hidden="true">→</span></button>
        </form>
        <div className="auth-divider"><span>{t('or')}</span></div>
        <button
          type="button"
          className="btn secondary full-width auth-google"
          onClick={handleGoogleLogin}
          disabled={pending || loading}
        >
          <span className="google-mark" aria-hidden="true">G</span>
          {t('continueGoogle')}
        </button>
        <div className="auth-divider"><span>{t('orContinueAsGuest')}</span></div>
        <button type="button" className="btn secondary full-width" onClick={handleGuest} disabled={pending || loading}>{t('continueGuest')}</button>
        <p className="auth-note">{t('guestNote')}</p>
        <p className="auth-switch">{t('noAccount')} <Link to="/signup">{t('createAccount')}</Link></p>
      </div>
    </section>
  );
}

export default Login;
