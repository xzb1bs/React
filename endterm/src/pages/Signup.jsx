import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { usePreferences } from '../preferences/usePreferences.js';

function Signup() {
  const { t } = usePreferences();
  const { signUp, googleLogin, loading, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [pending, setPending] = useState(false);
  const destination = `${location.state?.from?.pathname || '/plans'}${location.state?.from?.search || ''}`;

  useEffect(() => {
    if (!loading && user) navigate(destination, { replace: true });
  }, [destination, loading, navigate, user]);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    if (password.length < 8) {
      setFormError(t('passwordLength'));
      return;
    }
    if (password !== confirmPassword) {
      setFormError(t('passwordMismatch'));
      return;
    }
    setPending(true);
    await signUp(email.trim(), password);
    setPending(false);
  }

  async function handleGoogleLogin() {
    setPending(true);
    await googleLogin();
    setPending(false);
  }

  return (
    <section className="page auth-page">
      <div className="auth-art signup-art"><span>FIELD NOTES / 03</span><strong>Make room<br />for wonder.</strong><i>☾</i></div>
      <div className="login-card auth-card">
        <span className="eyebrow">{t('createAccount')}</span>
        <h1>{t('createAccount')}</h1>
        <p className="muted">{t('loginCopy')}</p>
        <form className="login-form" onSubmit={handleSubmit}>
          <label>{t('email')}<input type="email" name="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>{t('password')}<input type="password" name="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required /></label>
          <label>{t('passwordConfirm')}<input type="password" name="confirmPassword" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={8} required /></label>
          {formError && <p className="action-error" role="alert">{formError}</p>}
          <button type="submit" className="btn primary full-width" disabled={pending || loading}>{pending ? t('loading') : t('signUpAction')} <span aria-hidden="true">→</span></button>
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
        <p className="auth-switch">{t('hasAccount')} <Link to="/login">{t('signInAction')}</Link></p>
      </div>
    </section>
  );
}

export default Signup;
