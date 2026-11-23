import { useEffect, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { useAppDispatch, useAppSelector } from '../app/hooks.js';
import {
  fetchUserProfile,
  saveUserProfileDetails,
} from '../features/profile/profileSlice.js';
import { selectUserProfileEntry } from '../features/profile/profileSelectors.js';

const EMPTY_PROFILE = {
  firstName: '',
  lastName: '',
  gender: '',
  age: '',
};

function getProfileFormValues(savedProfile) {
  return savedProfile
    ? {
      firstName: savedProfile.firstName || '',
      lastName: savedProfile.lastName || '',
      gender: savedProfile.gender || '',
      age: savedProfile.age == null ? '' : String(savedProfile.age),
    }
    : EMPTY_PROFILE;
}

function Profile() {
  const { user, logout } = useAuth();
  const dispatch = useAppDispatch();
  const entry = useAppSelector((state) => selectUserProfileEntry(state, user.uid));
  const [profileDraft, setProfileDraft] = useState({ source: null, values: EMPTY_PROFILE });
  const [savedMessage, setSavedMessage] = useState('');
  const profile = profileDraft.source === entry.profile
    ? profileDraft.values
    : getProfileFormValues(entry.profile);

  useEffect(() => {
    dispatch(fetchUserProfile({ userId: user.uid }));
  }, [dispatch, user.uid]);

  function updateField(event) {
    const { name, value } = event.target;
    setProfileDraft({
      source: entry.profile,
      values: { ...profile, [name]: value },
    });
    setSavedMessage('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const result = await dispatch(saveUserProfileDetails({
      userId: user.uid,
      profile,
    }));
    if (saveUserProfileDetails.fulfilled.match(result)) {
      setSavedMessage('Profile saved.');
    } else {
      setSavedMessage('');
    }
  }

  const loading = entry.status === 'idle' || entry.status === 'pending';

  return (
    <section className="page profile-page">
      <article className="profile-card">
        <h1>Your profile</h1>
        <p className="muted">Your profile details are saved to your Firebase account.</p>
        <dl className="details-grid profile-details">
          <div><dt>Email</dt><dd>{user.email || 'No email available'}</dd></div>
          <div><dt>User ID</dt><dd>{user.uid}</dd></div>
        </dl>

        {loading ? (
          <p className="state">Loading profile…</p>
        ) : entry.status === 'rejected' ? (
          <div>
            <p className="action-error" role="alert">{entry.error}</p>
            <button
              type="button"
              className="btn secondary"
              onClick={() => dispatch(fetchUserProfile({ userId: user.uid, force: true }))}
            >
              Try again
            </button>
          </div>
        ) : (
          <form className="profile-form" onSubmit={handleSubmit}>
            <label>
              First name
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
              Last name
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
              Gender
              <select name="gender" value={profile.gender} onChange={updateField} required>
                <option value="">Select</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
              </select>
            </label>
            <label>
              Age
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
                {entry.saveStatus === 'pending' ? 'Saving…' : 'Save profile'}
              </button>
              <button type="button" className="btn secondary" onClick={logout}>
                Logout
              </button>
            </div>
          </form>
        )}
      </article>
    </section>
  );
}

export default Profile;
