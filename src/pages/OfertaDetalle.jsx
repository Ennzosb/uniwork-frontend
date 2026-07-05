import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import styles from './OfertaDetalle.module.css'

const MODALITY_LABELS = {
  presential: 'Presencial',
  remote: 'Remoto',
  hybrid: 'Híbrido',
}

function OfertaDetalle() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [offer, setOffer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notAvailable, setNotAvailable] = useState(false)
  const [applying, setApplying] = useState(false)
  const [applied, setApplied] = useState(false)
  const [error, setError] = useState('')
  const [reporting, setReporting] = useState(false)
  const [reportSent, setReportSent] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [showReportForm, setShowReportForm] = useState(false)

  useEffect(() => {
    api.get(`/offers/${id}`)
      .then(res => {
        setOffer(res.data.offer)
        setApplied(res.data.offer.already_applied || false)
      })
      .catch(() => setNotAvailable(true))
      .finally(() => setLoading(false))
  }, [id])

  const handleApply = async () => {
    if (!user) return navigate('/login')
    setApplying(true)
    setError('')
    try {
      await api.post(`/applications/offers/${id}/apply`, {})
      setApplied(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Error al postularse')
    } finally {
      setApplying(false)
    }
  }

  const handleReport = async () => {
    if (!user) return navigate('/login')
    if (reportReason.length < 10) return
    setReporting(true)
    try {
      await api.post('/reports', { type: 'offer', targetId: parseInt(id), reason: reportReason })
      setReportSent(true)
      setShowReportForm(false)
    } catch {}
    finally { setReporting(false) }
  }

  if (loading) return <><Navbar /><p style={{ padding: '2rem' }}>Cargando...</p></>

  if (notAvailable) return (
    <>
      <Navbar />
      <main className={styles.container}>
        <div className={styles.card}>
          <div className={styles.notAvailable}>
            <span className={styles.notAvailableIcon}>📭</span>
            <h2>Oferta no disponible</h2>
            <p>Esta oferta fue cerrada o eliminada por la empresa.</p>
            <button className={styles.applyBtn} onClick={() => navigate(-1)}>Volver</button>
          </div>
        </div>
      </main>
    </>
  )

  const companyName = offer.company?.companyName ?? offer.company_name ?? '?'
  const isStudent = user?.role === 'student'
  const modality = MODALITY_LABELS[offer.modality] ?? null

  return (
    <>
      <Navbar />
      <main className={styles.container}>
        <div className={styles.card}>
          <div className={styles.header}>
            <div className={styles.avatar}>
              {companyName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className={styles.titleRow}>
                <h1 className={styles.title}>{offer.title}</h1>
                {offer.is_new && <span className={styles.badge}>Nuevo</span>}
              </div>
              <p className={styles.company}>{companyName}</p>
            </div>
          </div>

          <div className={styles.meta}>
            <span>📍 {offer.city ?? offer.location}</span>
            <span>💼 {offer.schedule ?? offer.job_type}</span>
            {modality && <span>🖥 {modality}</span>}
            {offer.salary && <span>💰 ${offer.salary} / mes</span>}
          </div>

          {offer.tags?.length > 0 && (
            <div className={styles.tags}>
              {offer.tags.map(tag => (
                <span key={tag} className={styles.tag}>{tag}</span>
              ))}
            </div>
          )}

          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Descripción</h2>
            <p className={styles.description}>{offer.description}</p>
          </div>

          {offer.requirements && (
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Requisitos</h2>
              <p className={styles.description}>{offer.requirements}</p>
            </div>
          )}

          {error && <p className={styles.error}>{error}</p>}

          {isStudent && (
            <div className={styles.actions}>
              <button
                className={styles.applyBtn}
                onClick={handleApply}
                disabled={applying || applied}
              >
                {applied ? '✅ Postulado' : applying ? 'Enviando...' : 'Postularme'}
              </button>
            </div>
          )}

          {isStudent && (
            <div className={styles.reportArea}>
              {!reportSent ? (
                <button className={styles.reportBtn} onClick={() => setShowReportForm(!showReportForm)}>
                  ¿Algo está mal? Reportar esta oferta
                </button>
              ) : (
                <p className={styles.reportSuccess}>Reporte enviado</p>
              )}
            </div>
          )}

          {isStudent && showReportForm && (
            <div className={styles.section}>
              <textarea
                className={styles.reportTextarea}
                rows={3}
                placeholder="Describí el problema (mínimo 10 caracteres)"
                value={reportReason}
                onChange={e => setReportReason(e.target.value)}
              />
              <button
                className={styles.applyBtn}
                onClick={handleReport}
                disabled={reporting || reportReason.length < 10}
              >
                {reporting ? 'Enviando...' : 'Enviar reporte'}
              </button>
            </div>
          )}
        </div>
      </main>
    </>
  )
}

export default OfertaDetalle