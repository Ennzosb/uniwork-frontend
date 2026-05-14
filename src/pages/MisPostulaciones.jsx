import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import api from '../services/api'
import styles from './MisPostulaciones.module.css'

const STATUS_LABEL = {
  sent: 'Enviada',
  reviewing: 'En revisión',
  accepted: 'Aceptada',
  rejected: 'Rechazada',
  closed: 'Cerrada',
}

const STATUS_COLOR = {
  sent: 'gray',
  reviewing: 'purple',
  accepted: 'green',
  rejected: 'red',
  closed: 'gray',
}

const TABS = [
  { key: 'all', label: 'Todas' },
  { key: 'sent', label: 'Enviadas' },
  { key: 'reviewing', label: 'En revisión' },
  { key: 'accepted', label: 'Aceptadas' },
  { key: 'rejected', label: 'Rechazadas' },
  { key: 'closed', label: 'Cerradas' },
]

function MisPostulaciones() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    api.get('/applications/my')
      .then(res => setApplications(res.data.applications || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = activeTab === 'all'
    ? applications
    : applications.filter(a => a.status === activeTab)

  if (loading) return <><Navbar /><p style={{ padding: '2rem' }}>Cargando...</p></>

  return (
    <>
      <Navbar />
      <main className={styles.container}>
        <h1 className={styles.title}>Mis postulaciones</h1>

        {applications.length === 0 ? (
          <div className={styles.empty}>
            <p>Todavía no te postulaste a ninguna oferta.</p>
            <Link to="/empleos" className={styles.link}>Ver empleos disponibles</Link>
          </div>
        ) : (
          <>
            <div className={styles.tabs}>
              {TABS.map(tab => {
                const count = tab.key === 'all'
                  ? applications.length
                  : applications.filter(a => a.status === tab.key).length
                if (tab.key !== 'all' && count === 0) return null
                return (
                  <button
                    key={tab.key}
                    className={`${styles.tab} ${activeTab === tab.key ? styles.tabActive : ''}`}
                    onClick={() => setActiveTab(tab.key)}
                  >
                    {tab.label}
                    <span className={styles.tabCount}>{count}</span>
                  </button>
                )
              })}
            </div>

            {filtered.length === 0 ? (
              <div className={styles.emptyFilter}>No hay postulaciones con este estado.</div>
            ) : (
              <div className={styles.list}>
                {filtered.map(app => {
                  const title = app.jobOffer?.title ?? ''
                  const companyName = app.jobOffer?.company?.companyName ?? ''
                  const offerId = app.jobOffer?.id ?? ''
                  const isClosed = app.status === 'closed'
                  return (
                    <div key={app.id} className={`${styles.card} ${isClosed ? styles.cardClosed : ''}`}>
                      <div className={styles.cardLeft}>
                        <div className={styles.avatar}>
                          {companyName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className={styles.offerTitle}>{title}</h3>
                          <p className={styles.company}>{companyName}</p>
                          <p className={styles.date}>
                            Postulado el {new Date(app.createdAt).toLocaleDateString('es-AR')}
                          </p>
                        </div>
                      </div>
                      <div className={styles.cardRight}>
                        <span className={`${styles.status} ${styles[STATUS_COLOR[app.status]]}`}>
                          {STATUS_LABEL[app.status] || app.status}
                        </span>
                        {isClosed ? (
                          <span className={styles.unavailable}>Oferta no disponible</span>
                        ) : (
                          <Link to={`/ofertas/${offerId}`} className={styles.detailBtn}>
                            Ver oferta
                          </Link>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}
      </main>
    </>
  )
}

export default MisPostulaciones