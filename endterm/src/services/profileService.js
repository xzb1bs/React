import { firebaseApp } from '../auth/firebase.js';

const GUEST_PROFILE_KEY = 'anime-manga-profile-v1';
const VALID_GENDERS = new Set(['female', 'male', 'other', 'prefer-not-to-say']);

function getGuestStorageKey(userId) {
  return `${GUEST_PROFILE_KEY}:${userId}`;
}

async function getFirestoreTools() {
  if (!firebaseApp) {
    throw new Error('Firebase is not configured. Check your Firebase settings.');
  }

  const { doc, getDoc, getFirestore, setDoc } = await import('firebase/firestore');
  return { doc, getDoc, setDoc, database: getFirestore(firebaseApp) };
}

export async function getUserProfile(userId, isGuest) {
  if (isGuest) {
    const saved = localStorage.getItem(getGuestStorageKey(userId));
    if (!saved) return null;

    try {
      return JSON.parse(saved);
    } catch {
      throw new Error('Saved profile data is invalid.');
    }
  }

  const { doc, getDoc, database } = await getFirestoreTools();
  const snapshot = await getDoc(doc(database, 'users', userId));
  return snapshot.exists() ? snapshot.data() : null;
}

export async function saveUserProfile(userId, isGuest, profile) {
  const age = Number(profile.age);
  const firstName = profile.firstName.trim();
  const lastName = profile.lastName.trim();

  if (
    !firstName
    || firstName.length > 60
    || !lastName
    || lastName.length > 60
    || !VALID_GENDERS.has(profile.gender)
    || !Number.isInteger(age)
    || age < 1
    || age > 120
  ) {
    throw new Error('Enter valid profile details. Names must be 1–60 characters and age 1–120.');
  }

  const savedProfile = { firstName, lastName, gender: profile.gender, age };

  if (isGuest) {
    localStorage.setItem(getGuestStorageKey(userId), JSON.stringify(savedProfile));
    return savedProfile;
  }

  const { doc, setDoc, database } = await getFirestoreTools();
  await setDoc(doc(database, 'users', userId), savedProfile);
  return savedProfile;
}

export function getProfileErrorMessage(error) {
  const code = error?.code?.replace(/^firestore\//, '');
  const messages = {
    'permission-denied': 'You do not have permission to access this profile.',
    unavailable: 'Could not reach Firebase. Check your internet connection and try again.',
  };

  return messages[code] || error?.message || 'Could not load the profile.';
}
