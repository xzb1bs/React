const LOCAL_KEY_PREFIX = 'kairo-plans-v1';
const MAX_SESSIONS_PER_PLAN = 450;

async function getFirestoreTools() {
  const [{ collection, doc, getDocs, getFirestore, runTransaction, setDoc, updateDoc, writeBatch }, { firebaseApp }] =
    await Promise.all([
      import('firebase/firestore'),
      import('../auth/firebase.js'),
    ]);

  if (!firebaseApp) throw new Error('Firebase is not configured for cloud plans.');
  return {
    collection,
    doc,
    getDocs,
    database: getFirestore(firebaseApp),
    runTransaction,
    setDoc,
    updateDoc,
    writeBatch,
  };
}

function planCollection(user, tools) {
  return tools.collection(tools.database, 'users', user.uid, 'plans');
}

function localKey(user) {
  return `${LOCAL_KEY_PREFIX}:${user.uid}`;
}

function readLocalPlans(user) {
  const value = JSON.parse(localStorage.getItem(localKey(user)) || '[]');
  if (!Array.isArray(value)) throw new Error('Saved journey data is invalid.');
  return value;
}

function writeLocalPlans(user, plans) {
  localStorage.setItem(localKey(user), JSON.stringify(plans));
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `journey-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function forecastFinishDate(plan, currentCount = plan.currentCount) {
  if (plan.completedAt) return new Date(plan.completedAt).toISOString().slice(0, 10);
  const remaining = Math.max(0, Number(plan.targetCount) - Number(currentCount));
  if (remaining === 0) return new Date().toISOString().slice(0, 10);
  const weeklyUnits = Number(plan.unitsPerSession) * Number(plan.daysPerWeek);
  if (weeklyUnits < 1) throw new Error('A journey needs a valid weekly pace.');
  const days = Math.ceil(remaining / weeklyUnits) * 7;
  const forecast = new Date();
  forecast.setDate(forecast.getDate() + days);
  return forecast.toISOString().slice(0, 10);
}

export async function listWatchPlans(user) {
  if (user.isGuest) return readLocalPlans(user);
  const tools = await getFirestoreTools();
  const snapshots = await tools.getDocs(planCollection(user, tools));
  return Promise.all(snapshots.docs.map(async (planSnapshot) => {
    const sessionSnapshots = await tools.getDocs(tools.collection(planSnapshot.ref, 'sessions'));
    const sessions = sessionSnapshots.docs
      .map((session) => ({ id: session.id, ...session.data() }))
      .sort((a, b) => b.createdAt - a.createdAt);
    return { id: planSnapshot.id, ...planSnapshot.data(), sessions };
  }));
}

export async function createWatchPlan(user, input) {
  const plan = {
    titleId: String(input.titleId),
    titleName: input.titleName.trim(),
    type: input.type,
    targetCount: Number(input.targetCount),
    currentCount: 0,
    unitsPerSession: Number(input.unitsPerSession),
    daysPerWeek: Number(input.daysPerWeek),
    createdAt: Date.now(),
    updatedAt: Date.now(),
    sessions: [],
  };
  if (!plan.titleName || !['Anime', 'Manga'].includes(plan.type)
    || !Number.isInteger(plan.targetCount) || plan.targetCount < 1 || plan.targetCount > 3000
    || !Number.isInteger(plan.unitsPerSession) || plan.unitsPerSession < 1 || plan.unitsPerSession > 100
    || !Number.isInteger(plan.daysPerWeek) || plan.daysPerWeek < 1 || plan.daysPerWeek > 7) {
    throw new Error('Choose a title and enter a valid target and weekly pace.');
  }

  const id = makeId();
  if (user.isGuest) {
    const created = { ...plan, id };
    writeLocalPlans(user, [...readLocalPlans(user), created]);
    return created;
  }

  const tools = await getFirestoreTools();
  const ref = tools.doc(planCollection(user, tools), id);
  const cloudPlan = {
    titleId: plan.titleId,
    titleName: plan.titleName,
    type: plan.type,
    targetCount: plan.targetCount,
    currentCount: plan.currentCount,
    unitsPerSession: plan.unitsPerSession,
    daysPerWeek: plan.daysPerWeek,
    createdAt: plan.createdAt,
    updatedAt: plan.updatedAt,
  };
  await tools.setDoc(ref, cloudPlan);
  return { ...cloudPlan, id, sessions: [] };
}

export async function updateWatchPlan(user, planId, changes) {
  const safeChanges = {
    unitsPerSession: Number(changes.unitsPerSession),
    daysPerWeek: Number(changes.daysPerWeek),
    updatedAt: Date.now(),
  };
  if (!Number.isInteger(safeChanges.unitsPerSession) || safeChanges.unitsPerSession < 1 || safeChanges.unitsPerSession > 100
    || !Number.isInteger(safeChanges.daysPerWeek) || safeChanges.daysPerWeek < 1 || safeChanges.daysPerWeek > 7) {
    throw new Error('Choose a weekly pace between 1 and 7 sessions.');
  }
  if (user.isGuest) {
    const plans = readLocalPlans(user);
    const index = plans.findIndex((plan) => plan.id === planId);
    if (index < 0) throw new Error('Journey not found.');
    plans[index] = { ...plans[index], ...safeChanges };
    writeLocalPlans(user, plans);
    return plans[index];
  }

  const tools = await getFirestoreTools();
  const ref = tools.doc(planCollection(user, tools), planId);
  await tools.updateDoc(ref, safeChanges);
  return { id: planId, ...safeChanges };
}

export async function deleteWatchPlan(user, planId) {
  if (user.isGuest) {
    const plans = readLocalPlans(user);
    if (!plans.some((plan) => plan.id === planId)) throw new Error('Journey not found.');
    writeLocalPlans(user, plans.filter((plan) => plan.id !== planId));
    return;
  }

  const tools = await getFirestoreTools();
  const ref = tools.doc(planCollection(user, tools), planId);
  const sessions = await tools.getDocs(tools.collection(ref, 'sessions'));
  if (sessions.size > MAX_SESSIONS_PER_PLAN) {
    throw new Error('This journey has too many session records to remove in one operation.');
  }
  const batch = tools.writeBatch(tools.database);
  sessions.docs.forEach((session) => batch.delete(session.ref));
  batch.delete(ref);
  await batch.commit();
}

export async function logWatchSession(user, planId, requestedUnits) {
  const units = Number(requestedUnits);
  if (!Number.isInteger(units) || units < 1 || units > 100) {
    throw new Error('Log between 1 and 100 episodes or chapters.');
  }
  if (user.isGuest) {
    const plans = readLocalPlans(user);
    const index = plans.findIndex((plan) => plan.id === planId);
    if (index < 0) throw new Error('Journey not found.');
    const plan = plans[index];
    if (plan.sessions.length >= MAX_SESSIONS_PER_PLAN) {
      throw new Error('This journey has reached the local session-history limit.');
    }
    const actualUnits = Math.min(units, plan.targetCount - plan.currentCount);
    const session = { id: makeId(), units: actualUnits, createdAt: Date.now() };
    const currentCount = plan.currentCount + actualUnits;
    plans[index] = {
      ...plan,
      currentCount,
      ...(currentCount >= plan.targetCount ? { completedAt: session.createdAt } : {}),
      updatedAt: session.createdAt,
      sessions: [session, ...plan.sessions],
    };
    writeLocalPlans(user, plans);
    return plans[index];
  }

  const tools = await getFirestoreTools();
  const planRef = tools.doc(planCollection(user, tools), planId);
  const sessionsRef = tools.collection(planRef, 'sessions');
  const sessionRef = tools.doc(sessionsRef);
  let updatedPlan;
  await tools.runTransaction(tools.database, async (transaction) => {
    const snapshot = await transaction.get(planRef);
    if (!snapshot.exists()) throw new Error('Journey not found.');
    const plan = snapshot.data();
    const actualUnits = Math.min(units, plan.targetCount - plan.currentCount);
    if (actualUnits < 1) throw new Error('This journey is already complete.');
    const createdAt = Date.now();
    const currentCount = plan.currentCount + actualUnits;
    transaction.set(sessionRef, { units: actualUnits, createdAt });
    transaction.update(planRef, {
      currentCount,
      updatedAt: createdAt,
      ...(currentCount >= plan.targetCount ? { completedAt: createdAt } : {}),
    });
    updatedPlan = {
      id: planId,
      ...plan,
      currentCount,
      updatedAt: createdAt,
      ...(currentCount >= plan.targetCount ? { completedAt: createdAt } : {}),
    };
  });
  return updatedPlan;
}
