import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCatalog } from '../hooks/useCatalog.js';
import { useWatchPlans } from '../hooks/useWatchPlans.js';
import { forecastFinishDate } from '../services/plannerService.js';
import { usePreferences } from '../preferences/usePreferences.js';
import { useAuth } from '../auth/useAuth.js';

const PLAN_QUERY = '?limit=all&page=1';

function Plans() {
  const { t, language } = usePreferences();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const titleFromUrl = searchParams.get('title') || '';
  const { items: catalogItems } = useCatalog(PLAN_QUERY);
  const { plans, status, error, busy, run, refresh } = useWatchPlans();
  const [titleIdOverride, setTitleIdOverride] = useState(null);
  const titleId = titleIdOverride === null ? titleFromUrl : titleIdOverride;
  const [targetOverride, setTargetOverride] = useState('');
  const targetCount = targetOverride || (catalogItems.length && titleId
    ? String(catalogItems.find((item) => String(item.id) === titleId)?.episodes || 12)
    : '');
  const [unitsPerSession, setUnitsPerSession] = useState(2);
  const [daysPerWeek, setDaysPerWeek] = useState(3);
  const [editingId, setEditingId] = useState('');
  const [editPace, setEditPace] = useState({ unitsPerSession: 2, daysPerWeek: 3 });
  const selectedTitle = useMemo(() => catalogItems.find((item) => String(item.id) === titleId), [catalogItems, titleId]);

  async function createJourney(event) {
    event.preventDefault();
    if (!selectedTitle) return;
    const success = await run((api) => api.create({
      titleId: selectedTitle.id,
      titleName: selectedTitle.name,
      type: selectedTitle.type,
      targetCount,
      unitsPerSession,
      daysPerWeek,
    }));
    if (success) {
      setTitleIdOverride('');
      setTargetOverride('');
    }
  }

  async function logSession(plan) {
    const remaining = plan.targetCount - plan.currentCount;
    await run((api) => api.log(plan.id, Math.min(plan.unitsPerSession, remaining)));
  }

  async function savePace(planId) {
    const success = await run((api) => api.update(planId, editPace));
    if (success) setEditingId('');
  }

  async function removeJourney(plan) {
    if (!window.confirm(t('confirmDelete'))) return;
    await run((api) => api.remove(plan.id));
  }

  function formatDate(dateString) {
    return new Intl.DateTimeFormat(language, { year: 'numeric', month: 'short', day: 'numeric' })
      .format(new Date(`${dateString}T12:00:00`));
  }

  return (
    <section className="page plans-page">
      <header className="section-heading planner-heading">
        <div><span className="eyebrow">{t('personalStoryMap')}</span><h1>{t('plannerTitle')}</h1><p>{t('plannerCopy')}</p></div>
        <span className="storage-note"><i aria-hidden="true" />{user?.isGuest ? t('localStorage') : t('cloudStorage')}</span>
      </header>

      <div className="planner-layout">
        <aside className="plan-create-panel">
          <div className="panel-overline"><span>01</span><span>{t('setIntention')}</span></div>
          <h2>{t('newPlan')}</h2>
          <p className="panel-intro">{t('smallSteps')}</p>
          <form className="plan-form" onSubmit={createJourney}>
            <label>{t('chooseTitle')}
              <select value={titleId} onChange={(event) => {
                setTitleIdOverride(event.target.value);
                setTargetOverride('');
              }} required>
                <option value="">—</option>
                {catalogItems.map((item) => <option key={`${item.type}-${item.id}`} value={item.id}>{item.name} · {item.type}</option>)}
              </select>
            </label>
            <label>{t('target')}<input type="number" min="1" max="3000" value={targetCount} onChange={(event) => setTargetOverride(event.target.value)} required /></label>
            <div className="plan-form-row">
              <label>{t('unitsPerSession')}<input type="number" min="1" max="100" value={unitsPerSession} onChange={(event) => setUnitsPerSession(Number(event.target.value))} required /></label>
              <label>{t('daysPerWeek')}<input type="number" min="1" max="7" value={daysPerWeek} onChange={(event) => setDaysPerWeek(Number(event.target.value))} required /></label>
            </div>
            <p className="forecast-hint">{t('forecast')}: {targetCount && unitsPerSession && daysPerWeek ? formatDate(forecastFinishDate({ targetCount: Number(targetCount), currentCount: 0, unitsPerSession, daysPerWeek })) : '—'}</p>
            <button type="submit" className="btn primary full-width" disabled={busy || !selectedTitle}>{busy ? t('loading') : t('createPlan')} <span aria-hidden="true">→</span></button>
          </form>
          <div className="private-data-note"><span aria-hidden="true">✦</span><p>{user?.isGuest ? t('dataLocalNote') : t('cloudStorage')}</p></div>
        </aside>

        <div className="journeys-area">
          <div className="journey-list-heading"><div><span className="eyebrow">02 / {t('keepPace')}</span><h2>{t('activeJourneys')}</h2></div><span>{plans.length.toString().padStart(2, '0')} {t('journeyCount')}</span></div>
          {error && <p className="state error" role="alert">{error}</p>}
          {(status === 'idle' || status === 'pending') && <p className="state">{t('loading')}</p>}
          {status === 'rejected' && <button type="button" className="btn secondary" onClick={refresh}>{t('retry')}</button>}
          {status === 'fulfilled' && plans.length === 0 && (
            <div className="empty-journey"><span className="empty-orbit" aria-hidden="true">✳</span><h3>{t('noPlans')}</h3><p>{t('noPlansCopy')}</p><Link to="/titles" className="btn secondary">{t('addFirstPlan')} <span aria-hidden="true">↗</span></Link></div>
          )}
          <div className="journey-list">
            {plans.map((plan, index) => {
              const isComplete = plan.currentCount >= plan.targetCount;
              const progress = Math.min(100, Math.round((plan.currentCount / plan.targetCount) * 100));
              const date = forecastFinishDate(plan);
              return (
                <article className={`journey-card${isComplete ? ' is-complete' : ''}`} key={plan.id}>
                  <div className={`journey-art poster-${(Number(plan.titleId) % 6) + 1}`}>
                    <span>{String(index + 1).padStart(2, '0')} / {t('journeyWord')}</span>
                    <strong>{plan.titleName}</strong>
                    <small>{plan.type} · {plan.targetCount} {t('unitLabel')}</small>
                  </div>
                  <div className="journey-content">
                    <div className="journey-title-row"><div><span className="eyebrow">{plan.type === 'Anime' ? t('anime') : t('manga')} · {plan.daysPerWeek} {t('scheduled')}</span><h3>{plan.titleName}</h3></div><span className="progress-percent">{progress}%</span></div>
                    <div className="progress-track" role="progressbar" aria-label={`${plan.titleName} progress`} aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100"><span style={{ width: `${progress}%` }} /></div>
                    <div className="journey-progress-copy"><span>{plan.currentCount} / {plan.targetCount} {t('unitLabel')} · {plan.sessions?.length || 0} {t('sessions')}</span><span>{isComplete ? t('completedWord') : `${plan.targetCount - plan.currentCount} ${t('remaining')}`}</span></div>
                    <div className="journey-meta"><span><small>{t('forecast')}</small><strong>{formatDate(date)}</strong></span><span><small>{t('unitsPerSession')}</small><strong>{plan.unitsPerSession} {t('unitLabel')}</strong></span></div>
                    {plan.sessions?.length > 0 && (
                      <details className="session-history">
                        <summary>{t('recentSessions')} · {plan.sessions.length}</summary>
                        <ul>
                          {plan.sessions.slice(0, 5).map((session) => (
                            <li key={session.id}>
                              <span>{formatDate(new Date(session.createdAt).toISOString().slice(0, 10))}</span>
                              <strong>+{session.units} {t('unitsWord')}</strong>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                    {editingId === plan.id ? (
                      <div className="pace-editor">
                        <label>{t('unitsPerSession')}<input type="number" min="1" max="100" value={editPace.unitsPerSession} onChange={(event) => setEditPace((current) => ({ ...current, unitsPerSession: Number(event.target.value) }))} /></label>
                        <label>{t('daysPerWeek')}<input type="number" min="1" max="7" value={editPace.daysPerWeek} onChange={(event) => setEditPace((current) => ({ ...current, daysPerWeek: Number(event.target.value) }))} /></label>
                        <button type="button" className="btn primary" disabled={busy} onClick={() => savePace(plan.id)}>{t('savePace')}</button>
                        <button type="button" className="text-button" onClick={() => setEditingId('')}>{t('cancel')}</button>
                      </div>
                    ) : (
                      <div className="journey-actions">
                        {!isComplete && <button type="button" className="btn primary" disabled={busy} onClick={() => logSession(plan)}>{t('logSession')} <span aria-hidden="true">＋{Math.min(plan.unitsPerSession, plan.targetCount - plan.currentCount)}</span></button>}
                        <button type="button" className="text-button" onClick={() => { setEditingId(plan.id); setEditPace({ unitsPerSession: plan.unitsPerSession, daysPerWeek: plan.daysPerWeek }); }}>{t('tunePlan')}</button>
                        <button type="button" className="text-button danger-text" disabled={busy} onClick={() => removeJourney(plan)}>{t('deletePlan')}</button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Plans;
