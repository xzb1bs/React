import { Link } from 'react-router-dom'
import { usePreferences } from '../preferences/usePreferences.js'

function Offline() {
  const { t } = usePreferences()
  function retryConnection() {
    if (navigator.onLine) {
      window.location.reload()
    } else {
      window.location.assign('/offline.html')
    }
  }

  return (
    <section className="page offline-page">
      <h1>{t('offline')}</h1>
      <p>{t('offlineCopy')}</p>
      <div className="offline-actions">
        <button type="button" className="btn primary" onClick={retryConnection}>
          {t('retry')}
        </button>
        <Link to="/titles" className="btn secondary">{t('backToCatalog')}</Link>
      </div>
    </section>
  )
}

export default Offline
