import { useEffect, useState } from 'react';
import { useAuth } from '../auth/useAuth.js';
import { useAppDispatch, useAppSelector } from '../app/hooks.js';
import {
  fetchUserProfile,
  saveUserProfileDetails,
} from '../features/profile/profileSlice.js';
import { selectUserProfileEntry } from '../features/profile/profileSelectors.js';
import { usePreferences } from '../preferences/usePreferences.js';

const EMPTY_PROFILE = {
  firstName: '',
  lastName: '',
  gender: '',
  age: '',
};

function getProfileFormValues(profile) {
  return profile
    ? {
      firstName: profile.firstName || '',
      lastName: profile.lastName || '',
      gender: profile.gender || '',
      age: profile.age == null ? '' : String(profile.age),
    }
    : EMPTY_PROFILE;
}

function Profile() {
  const { t } = usePreferences();
  const { user, logout } = useAuth();
  const dispatch = useAppDispatch();
  const entry = useAppSelector((state) => selectUserProfileEntry(state, user.uid));
  const isGuest = user.isGuest === true;
  const [draft, setDraft] = useState(null);
  const [savedMessage, setSavedMessage] = useState('');
  const profile = draft || getProfileFormValues(entry.profile);
  const loading = entry.status === 'idle' || entry.status === 'pending';

  useEffect(() => {
    dispatch(fetchUserProfile({ userId: user.uid, isGuest }));
  }, [dispatch, isGuest, user.uid]);

  function updateField(event) {
    const { name, value } = event.target;
    setDraft({ ...profile, [name]: value });
    setSavedMessage('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const result = await dispatch(saveUserProfileDetails({
      userId: user.uid,
      isGuest,
      profile,
    }));
    if (saveUserProfileDetails.fulfilled.match(result)) {
      setDraft(null);
      setSavedMessage(t('profileSaved'));
    }
  }

  return (
    <section className="page profile-page">
      <article className="profile-card">
        <span className="eyebrow">{t('profile')}</span>
        <h1>{t('profileTitle')}</h1>
        <p className="muted">{t(user.isGuest ? 'guestProfileCopy' : 'profileCopy')}</p>
        <dl className="details-grid profile-details">
          <div><dt>{t('email')}</dt><dd>{user.email || t('noEmail')}</dd></div>
          <div><dt>{t('userId')}</dt><dd>{user.uid}</dd></div>
        </dl>

        {loading ? (
          <p className="state">{t('loading')}</p>
        ) : entry.status === 'rejected' ? (
          <div>
            <p className="action-error" role="alert">{entry.error}</p>
            <button
              type="button"
              className="btn secondary"
              onClick={() => dispatch(fetchUserProfile({
                userId: user.uid,
                isGuest,
                force: true,
              }))}
            >
              {t('retry')}
            </button>
          </div>
        ) : (
          <form className="profile-form" onSubmit={handleSubmit}>
            <label>
              {t('firstName')}
              <input
                type="text"
                name="firstName"
                autoComplete="given-name"
                maxLength={60}
                value={profile.firstName}
                onChange={updateField}
                required
              />
            </label>
            <label>
              {t('lastName')}
              <input
                type="text"
                name="lastName"
                autoComplete="family-name"
                maxLength={60}
                value={profile.lastName}
                onChange={updateField}
                required
              />
            </label>
            <label>
              {t('gender')}
              <select name="gender" value={profile.gender} onChange={updateField} required>
                <option value="">{t('selectGender')}</option>
                <option value="female">{t('female')}</option>
                <option value="male">{t('male')}</option>
                <option value="other">{t('other')}</option>
                <option value="prefer-not-to-say">{t('preferNotToSay')}</option>
              </select>
            </label>
            <label>
              {t('age')}
              <input
                type="number"
                name="age"
                min="1"
                max="120"
                step="1"
                value={profile.age}
                onChange={updateField}
                required
              />
            </label>
            {entry.saveError && <p className="action-error" role="alert">{entry.saveError}</p>}
            {savedMessage && <p className="profile-success" role="status">{savedMessage}</p>}
            <div className="profile-actions">
              <button type="submit" className="btn primary" disabled={entry.saveStatus === 'pending'}>
                {entry.saveStatus === 'pending' ? t('saving') : t('saveProfile')}
              </button>
              <button type="button" className="btn secondary" onClick={logout}>
                {t('signOut')}
              </button>
            </div>
          </form>
        )}
      </article>
    </section>
  );
}

export default Profile;
