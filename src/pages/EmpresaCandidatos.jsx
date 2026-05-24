import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import api from '../services/api'
import styles from './EmpresaCandidatos.module.css'

function EmpresaCandidatos() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [applications, setApplications] = useState([])
  const [offerTitle, setOfferTitle] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/offers/' + id),
      api.get('/applications/offers/' + id),
    ])
      .then(function(results) {
        var offerRes = results[0]
        var appRes = results[1]
        setOfferTitle(offerRes.data.offer ? offerRes.data.offer.title : 'Oferta')
        setApplications(appRes.data.applications || [])
      })
      .catch(function() {})
      .finally(function() { setLoading(false) })
  }, [id])

  const handleStatus = function(applicationId, status) {
    api.put('/applications/offers/' + id + '/applications/' + applicationId, { status })
      .then(function() {
        setApplications(function(prev) {
          return prev.map(function(a) {
            if (a.id === applicationId) return Object.assign({}, a, { status: status })
            return a
          })
        })
      })
      .catch(function() {})
  }

  const handleDownloadCV = function(studentId, studentName) {
    api.get('/students/' + studentId + '/cv', { responseType: 'blob' })
      .then(function(res) {
        const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
        const link = document.createElement('a')
        link.href = url
        link.setAttribute('download', 'CV_' + studentName.replace(' ', '_') + '.pdf')
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.URL.revokeObjectURL(url)
      })
      .catch(function() {})
  }

  const statusLabel = function(status) {
    if (status === 'reviewing') return { text: 'En revisión', cls: styles.statusReviewing }
    if (status === 'interview') return { text: 'Entrevista', cls: styles.statusReviewing }
    if (status === 'accepted') return { text: 'Aceptado', cls: styles.statusAccepted }
    if (status === 'rejected') return { text: 'Rechazado', cls: styles.statusRejected }
    return { text: 'Enviada', cls: styles.statusSent }
  }

  if (loading) {
    return (
      <div>
        <Navbar />
        <p style={{ padding: '2rem' }}>Cargando...</p>
      </div>
    )
  }

  return (
    <div>
      <Navbar />
      <main className={styles.container}>
        <div className={styles.header}>
          <button className={styles.backBtn} onClick={function() { navigate('/empresa') }}>
            Volver al panel
          </button>
          <h1 className={styles.pageTitle}>Candidatos</h1>
          <p className={styles.subtitle}>{offerTitle}</p>
        </div>

        {applications.length === 0 && (
          <div className={styles.empty}>
            Todavía no hay postulantes para esta oferta.
          </div>
        )}

        {applications.length > 0 && (
          <div className={styles.list}>
            {applications.map(function(app) {
              var label = statusLabel(app.status)
              var studentName = (app.student?.firstName || '') + ' ' + (app.student?.lastName || '')
              return (
                <div key={app.id} className={styles.card}>
                  <div className={styles.cardLeft}>
                    <div className={styles.avatar}>
                      {app.student?.firstName ? app.student.firstName.charAt(0).toUpperCase() : '?'}
                    </div>
                    <div className={styles.info}>
                      <p className={styles.name}>{studentName}</p>
                      {app.student?.career && (
                        <p className={styles.institution}>{app.student.career}</p>
                      )}
                      {app.student?.city && (
                        <p className={styles.city}>{app.student.city}</p>
                      )}
                    </div>
                  </div>
                  <div className={styles.cardRight}>
                    {app.student?.id && (
                      <button
                        className={styles.cvBtn}
                        onClick={function() { handleDownloadCV(app.student.id, studentName) }}
                      >
                        Descargar CV
                      </button>
                    )}
                    <span className={styles.status + ' ' + label.cls}>{label.text}</span>
                    <select
                      className={styles.select}
                      value={app.status}
                      onChange={function(e) { handleStatus(app.id, e.target.value) }}
                    >
                      <option value="sent" disabled>Enviada</option>
                      <option value="reviewing">En revisión</option>
                      <option value="interview">Entrevista</option>
                      <option value="accepted">Aceptar</option>
                      <option value="rejected">Rechazar</option>
                    </select>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

export default EmpresaCandidatos