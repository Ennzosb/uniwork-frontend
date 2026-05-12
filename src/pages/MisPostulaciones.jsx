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
}

const STATUS_COLOR = {
  sent: 'gray',
  reviewing: 'purple',
  accepted: 'green',
  rejected: 'red',
}

function MisPostulaciones() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/applications/my')
      .then(res => setApplications(res.data.applications || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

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
          <div className={styles.list}>
            {applications.map(app => (
              <div key={app.id} className={styles.card}>
                <div className={styles.cardLeft}>
                  <div className={styles.avatar}>
                    {app.company_name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className={styles.offerTitle}>{app.offer_title}</h3>
                    <p className={styles.company}>{app.company_name}</p>
                    <p className={styles.date}>
                      Postulado el {new Date(app.created_at).toLocaleDateString('es-AR')}
                    </p>
                  </div>
                </div>
                <div className={styles.cardRight}>
                  <span className={`${styles.status} ${styles[STATUS_COLOR[app.status]]}`}>
                    {STATUS_LABEL[app.status] || app.status}
                  </span>
                  <Link to={`/ofertas/${app.offer_id}`} className={styles.detailBtn}>
                    Ver oferta
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  )
}

export default MisPostulaciones