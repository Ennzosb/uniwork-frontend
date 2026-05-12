import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import api from '../services/api'
import styles from './EmpresaOferta.module.css'

function EmpresaOferta() {
  const { id } = useParams()
  const isEditing = Boolean(id) && id !== 'nueva'
  const navigate = useNavigate()

  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    job_type: 'Part-time',
    modality: 'presential',
    schedule: 'part-time',
    category: 'flexible',
    salary: '',
    tags: '',
    status: 'active',
  })
  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isEditing) return
    api.get(`/offers/${id}`)
      .then(res => {
        const o = res.data.offer
        setForm({
          title: o.title || '',
          description: o.description || '',
          location: o.location || '',
          job_type: o.job_type || 'Part-time',
          modality: o.modality || 'presential',
          schedule: o.schedule || 'part-time',
          category: o.category || 'flexible',
          salary: o.salary || '',
          tags: Array.isArray(o.tags) ? o.tags.join(', ') : (o.tags || ''),
          status: o.status || 'active',
        })
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id, isEditing])

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSave = async e => {
    e.preventDefault()
    setSaving(true)
    setError('')

    const payload = {
      ...form,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
    }

    try {
      if (isEditing) {
        await api.put(`/offers/${id}`, payload)
      } else {
        await api.post('/offers', payload)
      }
      navigate('/empresa')
    } catch {
      setError('Error al guardar la oferta. Revisá los datos e intentá de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <><Navbar /><p style={{ padding: '2rem' }}>Cargando...</p></>

  return (
    <>
      <Navbar />
      <main className={styles.container}>
        <div className={styles.header}>
          <button className={styles.backBtn} onClick={() => navigate('/empresa')}>
            ← Volver al panel
          </button>
          <h1 className={styles.pageTitle}>
            {isEditing ? 'Editar oferta' : 'Nueva oferta'}
          </h1>
        </div>

        <form onSubmit={handleSave} className={styles.form}>
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Información básica</h3>

            <div className={styles.field}>
              <label className={styles.label}>Título del puesto</label>
              <input
                className={styles.input}
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Ej: Asistente de Marketing, Trainee de Ingeniería..."
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Descripción</label>
              <textarea
                className={styles.textarea}
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={6}
                placeholder="Describí las tareas, requisitos y condiciones del puesto."
                required
              />
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Condiciones</h3>

            <div className={styles.row}>
              <div className={styles.field}>
                <label className={styles.label}>Ubicación</label>
                <input
                  className={styles.input}
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Ej: Buenos Aires, Remoto..."
                  required
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Tipo de jornada</label>
                <select className={styles.select} name="job_type" value={form.job_type} onChange={handleChange}>
                  <option value="Part-time">Part-time</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Pasantía">Pasantía</option>
                  <option value="Freelance">Freelance</option>
                </select>
              </div>
            </div>

            <div className={styles.row}>
              <div className={styles.field}>
                <label className={styles.label}>Modalidad</label>
                <select className={styles.select} name="modality" value={form.modality} onChange={handleChange}>
                  <option value="presential">Presencial</option>
                  <option value="remote">Remoto</option>
                  <option value="hybrid">Híbrido</option>
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Horario</label>
                <select className={styles.select} name="schedule" value={form.schedule} onChange={handleChange}>
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                </select>
              </div>
            </div>

            <div className={styles.row}>
              <div className={styles.field}>
                <label className={styles.label}>Categoría</label>
                <select className={styles.select} name="category" value={form.category} onChange={handleChange}>
                  <option value="flexible">Empleo flexible</option>
                  <option value="internship">Pasantía y carrera</option>
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Salario mensual (opcional)</label>
                <input
                  className={styles.input}
                  name="salary"
                  value={form.salary}
                  onChange={handleChange}
                  placeholder="Ej: 250000"
                />
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Etiquetas y estado</h3>

            <div className={styles.field}>
              <label className={styles.label}>Etiquetas</label>
              <input
                className={styles.input}
                name="tags"
                value={form.tags}
                onChange={handleChange}
                placeholder="Ej: Sin experiencia, Fines de semana, Atención al cliente"
              />
              <span className={styles.hint}>Separalas con comas.</span>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Estado de la oferta</label>
              <select className={styles.select} name="status" value={form.status} onChange={handleChange}>
                <option value="active">Activa</option>
                <option value="draft">Borrador</option>
                <option value="closed">Cerrada</option>
              </select>
            </div>
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={() => navigate('/empresa')}>
              Cancelar
            </button>
            <button type="submit" className={styles.saveBtn} disabled={saving}>
              {saving ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Publicar oferta'}
            </button>
          </div>
        </form>
      </main>
    </>
  )
}

export default EmpresaOferta