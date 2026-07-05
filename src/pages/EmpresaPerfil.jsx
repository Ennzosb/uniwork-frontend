import { useState, useEffect } from 'react'
import Navbar from '../components/layout/Navbar'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import styles from './EmpresaPerfil.module.css'

function EmpresaPerfil() {
  const { login } = useAuth()
  const [form, setForm] = useState({
    companyName: '',
    contactEmail: '',
    description: '',
    website: '',
    city: '',
    industry: '',
  })
  const [logoPreview, setLogoPreview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [pwSaving, setPwSaving] = useState(false)
  const [pwSuccess, setPwSuccess] = useState('')
  const [pwError, setPwError] = useState('')

  const [emailForm, setEmailForm] = useState({ newEmail: '', password: '' })
  const [emailSaving, setEmailSaving] = useState(false)
  const [emailSuccess, setEmailSuccess] = useState('')
  const [emailError, setEmailError] = useState('')

  useEffect(() => {
    api.get('/companies/profile')
      .then(res => {
        const p = res.data.profile
        setForm({
          companyName: p.companyName || '',
          contactEmail: p.contactEmail || '',
          description: p.description || '',
          website: p.website || '',
          city: p.city || '',
          industry: p.industry || '',
        })
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleLogo = async e => {
    const file = e.target.files[0]
    if (!file) return
    setLogoPreview(URL.createObjectURL(file))
    const fd = new FormData()
    fd.append('logo', file)
    try {
      await api.post('/companies/profile/logo', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
    } catch {}
  }

  const handleSave = async e => {
    e.preventDefault()
    setSaving(true)
    setSuccess(false)
    setError('')
    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([k, v]) => [k, v.trim() === '' ? null : v.trim()])
      )
      await api.put('/companies/profile', payload)
      setSuccess(true)
    } catch {
      setError('Error al guardar. Intentá de nuevo.')
    } finally {
      setSaving(false)
    }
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
      if (res.data.token) {
        localStorage.setItem('token', res.data.token)
      }
      if (res.data.user) {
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

  const initial = form.companyName?.charAt(0).toUpperCase() || '?'

  return (
    <>
      <Navbar />
      <main className={styles.container}>
        <h1 className={styles.pageTitle}>Perfil de empresa</h1>

        <div className={styles.layout}>
          <div className={styles.left}>
            <div className={styles.logoCard}>
              <div className={styles.logoCircle}>
                {logoPreview
                  ? <img src={logoPreview} alt="logo" className={styles.logoImg} />
                  : <span className={styles.logoInitial}>{initial}</span>
                }
              </div>
              <h2 className={styles.companyName}>{form.companyName || 'Tu empresa'}</h2>
              {form.industry && <p className={styles.industry}>{form.industry}</p>}
              {form.city && <p className={styles.city}>{form.city}</p>}
              <label className={styles.logoUpload}>
                Cambiar logo
                <input type="file" accept="image/*" onChange={handleLogo} hidden />
              </label>
            </div>

            <div className={styles.infoCard}>
              <h3 className={styles.infoTitle}>Estado de la cuenta</h3>
              <div className={styles.statusRow}>
                <span className={styles.statusDot} />
                <span className={styles.statusText}>Cuenta activa</span>
              </div>
              {form.website && (
                <a href={form.website} target="_blank" rel="noreferrer" className={styles.websiteLink}>
                  🌐 {form.website.replace(/^https?:\/\//, '')}
                </a>
              )}
            </div>
          </div>

          <div className={styles.right}>
            <form onSubmit={handleSave} className={styles.form}>
              <h3 className={styles.sectionTitle}>Información de la empresa</h3>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label className={styles.label}>Nombre de la empresa</label>
                  <input className={styles.input} name="companyName" value={form.companyName} onChange={handleChange} placeholder="Ej: AppFactory S.A." />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Industria / Rubro</label>
                  <input className={styles.input} name="industry" value={form.industry} onChange={handleChange} placeholder="Ej: Tecnología, Retail..." />
                </div>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Email de contacto</label>
                <input className={styles.input} name="contactEmail" type="email" value={form.contactEmail} onChange={handleChange} />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Descripción</label>
                <textarea
                  className={styles.textarea}
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Contá brevemente a qué se dedica tu empresa y qué tipo de perfiles buscás."
                />
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label className={styles.label}>Ciudad</label>
                  <input className={styles.input} name="city" value={form.city} onChange={handleChange} placeholder="Ej: Buenos Aires" />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Sitio web</label>
                  <input className={styles.input} name="website" value={form.website} onChange={handleChange} placeholder="https://..." />
                </div>
              </div>

              {success && <p className={styles.success}>¡Cambios guardados correctamente!</p>}
              {error && <p className={styles.error}>{error}</p>}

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
                  onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))}
                  placeholder="••••••••"
                />
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label className={styles.label}>Nueva contraseña</label>
                  <input
                    className={styles.input}
                    type="password"
                    value={pwForm.newPassword}
                    onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))}
                    placeholder="••••••••"
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Confirmar nueva contraseña</label>
                  <input
                    className={styles.input}
                    type="password"
                    value={pwForm.confirmPassword}
                    onChange={e => setPwForm(p => ({ ...p, confirmPassword: e.target.value }))}
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {pwSuccess && <p className={styles.success}>{pwSuccess}</p>}
              {pwError && <p className={styles.error}>{pwError}</p>}

              <div className={styles.actions}>
                <button className={styles.saveBtn} type="submit" disabled={pwSaving}>
                  {pwSaving ? 'Guardando...' : 'Cambiar contraseña'}
                </button>
              </div>
            </form>

            <form onSubmit={handleChangeEmail} className={styles.form} style={{ marginTop: '1.5rem' }}>
              <h3 className={styles.sectionTitle}>Cambiar email de acceso</h3>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label className={styles.label}>Nuevo email</label>
                  <input
                    className={styles.input}
                    type="email"
                    value={emailForm.newEmail}
                    onChange={e => setEmailForm(p => ({ ...p, newEmail: e.target.value }))}
                    placeholder="nuevo@email.com"
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Contraseña para confirmar</label>
                  <input
                    className={styles.input}
                    type="password"
                    value={emailForm.password}
                    onChange={e => setEmailForm(p => ({ ...p, password: e.target.value }))}
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {emailSuccess && <p className={styles.success}>{emailSuccess}</p>}
              {emailError && <p className={styles.error}>{emailError}</p>}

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

export default EmpresaPerfil