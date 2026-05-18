import { useState, useEffect } from 'react'
import Navbar from '../components/layout/Navbar'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import styles from './Perfil.module.css'

function Perfil() {
  const { user } = useAuth()
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    bio: '',
    institution: '',
    city: '',
    career: '',
  })
  const [cvLoaded, setCvLoaded] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)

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
          </div>
        </div>
      </main>
    </>
  )
}

export default Perfil