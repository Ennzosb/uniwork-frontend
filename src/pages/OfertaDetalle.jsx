import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import styles from './OfertaDetalle.module.css'

function OfertaDetalle() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [offer, setOffer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [applied, setApplied] = useState(false)
  const [saved, setSaved] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api.get(`/offers/${id}`)
      .then(res => {
        setOffer(res.data.offer)
        setApplied(res.data.offer.already_applied || false)
        setSaved(res.data.offer.already_saved || false)
      })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false))
  }, [id])

  const handleApply = async () => {
    if (!user) return navigate('/login')
    setApplying(true)
    setError('')
    try {
      await api.post(`/applications/offers/${id}/apply`, { coverLetter })
      setApplied(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Error al postularse')
    } finally {
      setApplying(false)
    }
  }

  const handleSave = async () => {
    if (!user) return navigate('/login')
    try {
      if (saved) {
        await api.delete(`/saved/${id}`)
        setSaved(false)
      } else {
        await api.post(`/saved/${id}`)
        setSaved(true)
      }
    } catch {}
  }

  if (loading) return <><Navbar /><p style={{ padding: '2rem' }}>Cargando...</p></>
  if (!offer) return null

  const companyName = offer.company?.companyName ?? offer.company_name ?? '?'
  const isStudent = user?.role === 'student'
  const canInteract = isStudent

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

          {!applied && isStudent && (
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Carta de presentación</h2>
              <textarea
                className={styles.coverLetter}
                rows={4}
                placeholder="Contale a la empresa por qué sos el candidato ideal... (opcional)"
                value={coverLetter}
                onChange={e => setCoverLetter(e.target.value)}
              />
            </div>
          )}

          {error && <p className={styles.error}>{error}</p>}

          {canInteract && (
            <div className={styles.actions}>
              <button className={styles.saveBtn} onClick={handleSave}>
                {saved ? '❤️ Guardado' : '🤍 Guardar'}
              </button>
              <button
                className={styles.applyBtn}
                onClick={handleApply}
                disabled={applying || applied}
              >
                {applied ? '✅ Postulado' : applying ? 'Enviando...' : 'Postularme'}
              </button>
            </div>
          )}
        </div>
      </main>
    </>
  )
}

export default OfertaDetalle