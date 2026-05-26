import { useState, useEffect } from 'react'
import Navbar from '../components/layout/Navbar'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import styles from './Perfil.module.css'

const AVAILABILITY_LABELS = {
  morning: 'Mañana',
  afternoon: 'Tarde',
  night: 'Noche',
  'full-time': 'Full-time',
  'part-time': 'Part-time',
}

function Perfil() {
  const { user, login } = useAuth()
  const [form, setForm] = useState({
    firstName: '', lastName: '', bio: '', institution: '', city: '', career: '',
    studyYear: '', availability: '',
  })
  const [cvLoaded, setCvLoaded] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [pwSaving, setPwSaving] = useState(false)
  const [pwError, setPwError] = useState('')
  const [pwSuccess, setPwSuccess] = useState('')

  const [emailForm, setEmailForm] = useState({ newEmail: '', password: '' })
  const [emailSaving, setEmailSaving] = useState(false)
  const [emailError, setEmailError] = useState('')
  const [emailSuccess, setEmailSuccess] = useState('')

  useEffect(() => {
    api.get('/students/profile')
      .then(res => {
        const p = res.data.profile
        setForm({
          firstName: p.firstName || '',
          lastName: p.lastName || '',
          bio: p.bio || '',
          institution: p.institution || '',
          city: p.city || '',
          career: p.career || '',
          studyYear: p.studyYear || '',
          availability: p.availability || '',
        })
        setCvLoaded(!!p.cvFileName)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSave = async e => {
    e.preventDefault()
    setSaving(true)
    setSuccess(false)
    try {
      await api.put('/students/profile', form)
      setSuccess(true)
    } catch {}
    finally { setSaving(false) }
  }

  const handleCv = async e => {
    const file = e.target.files[0]
    if (!file) return
    const fd = new FormData()
    fd.append('cv', file)
    try {
      const res = await api.post('/students/profile/cv', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      if (res.data.cvFileName) setCvLoaded(true)
    } catch {}
  }

  const handleChangePassword = async e => {
    e.preventDefault()
    setPwError('')
    setPwSuccess('')
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('Las contraseñas no coinciden.')
      return
    }
    setPwSaving(true)
    try {
      const res = await api.put('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      })
      if (res.data.token) {
        localStorage.setItem('token', res.data.token)
      }
      setPwSuccess('Contraseña actualizada correctamente.')
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setPwError(err.response?.data?.message || 'Error al cambiar la contraseña.')
    } finally {
      setPwSaving(false)
    }
  }

  const handleChangeEmail = async e => {
    e.preventDefault()
    setEmailError('')
    setEmailSuccess('')
    setEmailSaving(true)
    try {
      const res = await api.put('/auth/change-email', emailForm)
      if (res.data.token && res.data.user) {
        login(res.data.token, res.data.user)
      }
      setEmailSuccess('Email actualizado correctamente.')
      setEmailForm({ newEmail: '', password: '' })
    } catch (err) {
      setEmailError(err.response?.data?.message || 'Error al cambiar el email.')
    } finally {
      setEmailSaving(false)
    }
  }

  if (loading) return <><Navbar /><p style={{ padding: '2rem' }}>Cargando...</p></>

  return (
    <>
      <Navbar />
      <main className={styles.container}>
        <h1 className={styles.pageTitle}>Mi perfil</h1>

        <div className={styles.layout}>
          <div className={styles.left}>
            <div className={styles.avatarCard}>
              <div className={styles.avatarCircle}>👤</div>
              <h2 className={styles.name}>{form.firstName} {form.lastName}</h2>
              <p className={styles.meta}>{form.institution}</p>
              <p className={styles.meta}>{form.city}</p>
            </div>

            <div className={styles.cvCard}>
              <h3 className={styles.cvTitle}>Estado del CV</h3>
              {cvLoaded ? (
                <>
                  <p className={styles.cvStatus}>✅ CV cargado</p>
                  <label className={styles.cvBtn}>
                    Cambiar CV
                    <input type="file" accept=".pdf" onChange={handleCv} hidden />
                  </label>
                </>
              ) : (
                <>
                  <p className={styles.cvStatusEmpty}>Sin CV cargado</p>
                  <label className={styles.cvBtn}>
                    Subir CV
                    <input type="file" accept=".pdf" onChange={handleCv} hidden />
                  </label>
                </>
              )}
            </div>
          </div>

          <div className={styles.right}>
            <form onSubmit={handleSave} className={styles.form}>
              <h3 className={styles.sectionTitle}>Información personal</h3>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label className={styles.label}>Nombre</label>
                  <input className={styles.input} name="firstName" value={form.firstName} onChange={handleChange} />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Apellido</label>
                  <input className={styles.input} name="lastName" value={form.lastName} onChange={handleChange} />
                </div>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Sobre mí</label>
                <textarea className={styles.textarea} name="bio" value={form.bio} onChange={handleChange} rows={4} />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Institución</label>
                <input className={styles.input} name="institution" value={form.institution} onChange={handleChange} />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Carrera</label>
                <input className={styles.input} name="career" value={form.career} onChange={handleChange} />
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label className={styles.label}>Año de cursada</label>
                  <input
                    className={styles.input}
                    name="studyYear"
                    type="number"
                    min="1"
                    max="10"
                    value={form.studyYear}
                    onChange={handleChange}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Disponibilidad</label>
                  <select className={styles.input} name="availability" value={form.availability} onChange={handleChange}>
                    <option value="">Sin especificar</option>
                    <option value="morning">Mañana</option>
                    <option value="afternoon">Tarde</option>
                    <option value="night">Noche</option>
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                  </select>
                </div>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Ciudad</label>
                <input className={styles.input} name="city" value={form.city} onChange={handleChange} />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Carga de CV</label>
                <label className={styles.dropzone}>
                  <span>📄</span>
                  <span>Arrastrá tu archivo aquí o hacé click para buscar</span>
                  <input type="file" accept=".pdf" onChange={handleCv} hidden />
                </label>
              </div>

              {success && <p className={styles.success}>¡Cambios guardados!</p>}

              <div className={styles.actions}>
                <button className={styles.saveBtn} type="submit" disabled={saving}>
                  {saving ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            </form>

            <form onSubmit={handleChangePassword} className={styles.form} style={{ marginTop: '1.5rem' }}>
              <h3 className={styles.sectionTitle}>Cambiar contraseña</h3>

              <div className={styles.field}>
                <label className={styles.label}>Contraseña actual</label>
                <input
                  className={styles.input}
                  type="password"
                  value={pwForm.currentPassword}
                  onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  required
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Nueva contraseña</label>
                <input
                  className={styles.input}
                  type="password"
                  value={pwForm.newPassword}
                  onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  required
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Confirmar nueva contraseña</label>
                <input
                  className={styles.input}
                  type="password"
                  value={pwForm.confirmPassword}
                  onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                  required
                />
              </div>

              {pwError && <p style={{ color: 'var(--red)', fontSize: '0.875rem' }}>{pwError}</p>}
              {pwSuccess && <p className={styles.success}>{pwSuccess}</p>}

              <div className={styles.actions}>
                <button className={styles.saveBtn} type="submit" disabled={pwSaving}>
                  {pwSaving ? 'Guardando...' : 'Cambiar contraseña'}
                </button>
              </div>
            </form>

            <form onSubmit={handleChangeEmail} className={styles.form} style={{ marginTop: '1.5rem' }}>
              <h3 className={styles.sectionTitle}>Cambiar email</h3>

              <div className={styles.field}>
                <label className={styles.label}>Email actual</label>
                <input className={styles.input} value={user?.email || ''} disabled style={{ opacity: 0.6, cursor: 'not-allowed' }} />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Nuevo email</label>
                <input
                  className={styles.input}
                  type="email"
                  value={emailForm.newEmail}
                  onChange={e => setEmailForm({ ...emailForm, newEmail: e.target.value })}
                  required
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Contraseña para confirmar</label>
                <input
                  className={styles.input}
                  type="password"
                  value={emailForm.password}
                  onChange={e => setEmailForm({ ...emailForm, password: e.target.value })}
                  required
                />
              </div>

              {emailError && <p style={{ color: 'var(--red)', fontSize: '0.875rem' }}>{emailError}</p>}
              {emailSuccess && <p className={styles.success}>{emailSuccess}</p>}

              <div className={styles.actions}>
                <button className={styles.saveBtn} type="submit" disabled={emailSaving}>
                  {emailSaving ? 'Guardando...' : 'Cambiar email'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </>
  )
}

export default Perfil