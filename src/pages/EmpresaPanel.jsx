import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import api from '../services/api'
import styles from './EmpresaPanel.module.css'

const AVAILABILITY_LABELS = {
  morning: 'Mañana',
  afternoon: 'Tarde',
  night: 'Noche',
  'full-time': 'Full-time',
  'part-time': 'Part-time',
}

const SCHEDULE_LABELS = {
  'full-time': 'Full-time',
  'part-time': 'Part-time',
}

function EmpresaPanel() {
  const [offers, setOffers] = useState([])
  const [stats, setStats] = useState({ total: 0, active: 0, applications: 0 })
  const [isVerified, setIsVerified] = useState(true)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const [candidateFilters, setCandidateFilters] = useState({ career: '', city: '', studyYear: '', availability: '' })
  const [candidates, setCandidates] = useState([])
  const [candidatesLoading, setCandidatesLoading] = useState(false)
  const [candidatesSearched, setCandidatesSearched] = useState(false)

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

  const handleToggle = async (id, currentStatus) => {
    const action = currentStatus ? 'pausar' : 'reactivar'
    if (!window.confirm(`¿Querés ${action} esta oferta?`)) return
    try {
      const res = await api.put(`/companies/offers/${id}/toggle`)
      const updated = res.data.offer
      setOffers(prev => prev.map(o => o.id === id ? { ...o, isActive: updated.isActive } : o))
      setStats(prev => ({
        ...prev,
        active: updated.isActive ? prev.active + 1 : prev.active - 1,
      }))
    } catch {}
  }

  const handleSearchCandidates = async (e) => {
    e.preventDefault()
    setCandidatesLoading(true)
    setCandidatesSearched(true)
    try {
      const params = {}
      if (candidateFilters.career) params.career = candidateFilters.career
      if (candidateFilters.city) params.city = candidateFilters.city
      if (candidateFilters.studyYear) params.studyYear = candidateFilters.studyYear
      if (candidateFilters.availability) params.availability = candidateFilters.availability
      const res = await api.get('/companies/candidates', { params })
      setCandidates(res.data.candidates || [])
    } catch {
      setCandidates([])
    } finally {
      setCandidatesLoading(false)
    }
  }

  const statusLabel = isActive => {
    if (isActive) return { text: 'Activa', cls: styles.statusActive }
    return { text: 'Pausada', cls: styles.statusClosed }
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
              const { text, cls } = statusLabel(offer.isActive)
              return (
                <div key={offer.id} className={styles.tableRow}>
                  <div className={styles.offerInfo}>
                    <div className={styles.offerAvatar}>
                      {offer.title?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className={styles.offerTitle}>{offer.title}</p>
                      <p className={styles.offerLocation}>{offer.city}</p>
                    </div>
                  </div>
                  <span className={styles.jobType}>{SCHEDULE_LABELS[offer.schedule] || offer.schedule}</span>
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
                      className={offer.isActive ? styles.deleteBtn : styles.editBtn}
                      onClick={() => handleToggle(offer.id, offer.isActive)}
                    >
                      {offer.isActive ? 'Pausar' : 'Reactivar'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <h2 className={styles.sectionTitle} style={{ marginTop: '2.5rem' }}>Buscar candidatos</h2>
        <p className={styles.candidatesSubtitle}>Encontrá estudiantes según carrera, ciudad, año y disponibilidad.</p>

        <form className={styles.candidatesForm} onSubmit={handleSearchCandidates}>
          <input
            className={styles.candidateInput}
            placeholder="Carrera (ej: Ingeniería)"
            value={candidateFilters.career}
            onChange={e => setCandidateFilters(prev => ({ ...prev, career: e.target.value }))}
          />
          <input
            className={styles.candidateInput}
            placeholder="Ciudad"
            value={candidateFilters.city}
            onChange={e => setCandidateFilters(prev => ({ ...prev, city: e.target.value }))}
          />
          <input
            className={styles.candidateInput}
            placeholder="Año de cursada"
            type="number"
            min="1"
            max="10"
            value={candidateFilters.studyYear}
            onChange={e => setCandidateFilters(prev => ({ ...prev, studyYear: e.target.value }))}
          />
          <select
            className={styles.candidateSelect}
            value={candidateFilters.availability}
            onChange={e => setCandidateFilters(prev => ({ ...prev, availability: e.target.value }))}
          >
            <option value="">Cualquier disponibilidad</option>
            <option value="morning">Mañana</option>
            <option value="afternoon">Tarde</option>
            <option value="night">Noche</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
          </select>
          <button type="submit" className={styles.searchBtn} disabled={candidatesLoading}>
            {candidatesLoading ? 'Buscando...' : 'Buscar'}
          </button>
        </form>

        {candidatesSearched && !candidatesLoading && candidates.length === 0 && (
          <div className={styles.candidatesEmpty}>
            No se encontraron estudiantes con esos filtros.
          </div>
        )}

        {candidates.length > 0 && (
          <div className={styles.candidatesList}>
            {candidates.map(c => (
              <div key={c.id} className={styles.candidateCard}>
                <div className={styles.candidateAvatar}>
                  {c.firstName?.charAt(0).toUpperCase()}
                </div>
                <div className={styles.candidateInfo}>
                  <p className={styles.candidateName}>{c.firstName} {c.lastName}</p>
                  {c.user?.email && <p className={styles.candidateMeta}>{c.user.email}</p>}
                  {c.career && <p className={styles.candidateCareer}>{c.career}{c.studyYear ? ` · Año ${c.studyYear}` : ''}</p>}
                  {c.institution && <p className={styles.candidateMeta}>{c.institution}</p>}
                  <div className={styles.candidateTags}>
                    {c.city && <span className={styles.candidateTag}>{c.city}</span>}
                    {c.availability && <span className={styles.candidateTag}>{AVAILABILITY_LABELS[c.availability] || c.availability}</span>}
                  </div>
                  {c.bio && <p className={styles.candidateBio}>{c.bio}</p>}
                </div>
              </div>
            ))}
          </div>
        )}

      </main>
    </>
  )
}

export default EmpresaPanel