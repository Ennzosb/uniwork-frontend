import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import api from '../services/api'
import styles from './EmpresaPanel.module.css'

function EmpresaPanel() {
  const [offers, setOffers] = useState([])
  const [stats, setStats] = useState({ total: 0, active: 0, applications: 0 })
  const [isVerified, setIsVerified] = useState(true)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      api.get('/auth/me'),
      api.get('/companies/my-offers'),
    ]).then(([meRes, offersRes]) => {
      setIsVerified(meRes.data.profile?.isVerified ?? false)
      const data = offersRes.data.offers || []
      setOffers(data)
      setStats({
        total: data.length,
        active: data.filter(o => o.isActive === true).length,
        applications: data.reduce((acc, o) => acc + (o.applications_count || 0), 0),
      })
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta oferta?')) return
    try {
      await api.delete(`/offers/${id}`)
      setOffers(prev => prev.filter(o => o.id !== id))
      setStats(prev => ({ ...prev, total: prev.total - 1 }))
    } catch {}
  }

  const statusLabel = status => {
    if (status === 'active') return { text: 'Activa', cls: styles.statusActive }
    if (status === 'closed') return { text: 'Cerrada', cls: styles.statusClosed }
    return { text: 'Borrador', cls: styles.statusDraft }
  }

  if (loading) return <><Navbar /><p style={{ padding: '2rem' }}>Cargando...</p></>

  return (
    <>
      <Navbar />
      <main className={styles.container}>

        {!isVerified && (
          <div className={styles.verificationBanner}>
            <span className={styles.bannerIcon}>⏳</span>
            <div>
              <strong>Tu empresa está pendiente de verificación</strong>
              <p>Un administrador revisará tu cuenta pronto. Mientras tanto, podés completar tu perfil pero no podrás publicar ofertas.</p>
            </div>
          </div>
        )}

        <div className={styles.header}>
          <div>
            <h1 className={styles.pageTitle}>Panel de empresa</h1>
            <p className={styles.subtitle}>Gestioná tus ofertas y revisá los postulantes.</p>
          </div>
          {isVerified && (
            <button className={styles.newBtn} onClick={() => navigate('/empresa/ofertas/nueva')}>
              + Nueva oferta
            </button>
          )}
        </div>

        <div className={styles.statsRow}>
          <div className={styles.statCard}>
            <span className={styles.statNumber}>{stats.total}</span>
            <span className={styles.statLabel}>Ofertas publicadas</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statNumber}>{stats.active}</span>
            <span className={styles.statLabel}>Ofertas activas</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statNumber}>{stats.applications}</span>
            <span className={styles.statLabel}>Postulaciones recibidas</span>
          </div>
        </div>

        <h2 className={styles.sectionTitle}>Mis ofertas</h2>

        {offers.length === 0 ? (
          <div className={styles.empty}>
            {isVerified ? (
              <>
                <p>Todavía no publicaste ninguna oferta.</p>
                <button className={styles.newBtn} onClick={() => navigate('/empresa/ofertas/nueva')}>
                  Crear primera oferta
                </button>
              </>
            ) : (
              <p>Podrás publicar ofertas una vez que tu cuenta sea verificada.</p>
            )}
          </div>
        ) : (
          <div className={styles.table}>
            <div className={styles.tableHead}>
              <span>Oferta</span>
              <span>Tipo</span>
              <span>Postulantes</span>
              <span>Estado</span>
              <span>Acciones</span>
            </div>

            {offers.map(offer => {
              const { text, cls } = statusLabel(offer.status)
              return (
                <div key={offer.id} className={styles.tableRow}>
                  <div className={styles.offerInfo}>
                    <div className={styles.offerAvatar}>
                      {offer.title?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className={styles.offerTitle}>{offer.title}</p>
                      <p className={styles.offerLocation}>{offer.location}</p>
                    </div>
                  </div>
                  <span className={styles.jobType}>{offer.job_type}</span>
                  <Link
                    to={`/empresa/ofertas/${offer.id}/candidatos`}
                    className={styles.candidatesLink}
                  >
                    {offer.applications_count || 0} ver
                  </Link>
                  <span className={`${styles.status} ${cls}`}>{text}</span>
                  <div className={styles.actions}>
                    <button
                      className={styles.editBtn}
                      onClick={() => navigate(`/empresa/ofertas/${offer.id}/editar`)}
                    >
                      Editar
                    </button>
                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(offer.id)}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </>
  )
}

export default EmpresaPanel