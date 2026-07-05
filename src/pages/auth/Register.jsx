import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import styles from './Auth.module.css'

function Register() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({
    email: '',
    password: '',
    role: 'student',
    firstName: '',
    lastName: '',
    companyName: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/auth/register', form)
      login(res.data.token, res.data.user)
      const role = res.data.user.role
      if (role === 'company') navigate('/empresa')
      else navigate('/perfil')
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrarse')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.backWrapper}>
        <Link to="/" className={styles.backLink}>← Volver al inicio</Link>
        <div className={styles.card}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>U</span>
            <span className={styles.logoText}>UniWork</span>
          </div>

          <h1 className={styles.title}>Crear cuenta</h1>

          {error && <p className={styles.error}>{error}</p>}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label className={styles.label}>Soy</label>
              <select
                className={styles.input}
                name="role"
                value={form.role}
                onChange={handleChange}
              >
                <option value="student">Estudiante</option>
                <option value="company">Empresa</option>
              </select>
            </div>

            {form.role === 'student' && (
              <>
                <div className={styles.field}>
                  <label className={styles.label}>Nombre</label>
                  <input
                    className={styles.input}
                    type="text"
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    placeholder="Juan"
                    required
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Apellido</label>
                  <input
                    className={styles.input}
                    type="text"
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    placeholder="Perez"
                    required
                  />
                </div>
              </>
            )}

            {form.role === 'company' && (
              <div className={styles.field}>
                <label className={styles.label}>Nombre de la empresa</label>
                <input
                  className={styles.input}
                  type="text"
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  placeholder="Mi Empresa S.A."
                  required
                />
              </div>
            )}

            <div className={styles.field}>
              <label className={styles.label}>Email</label>
              <input
                className={styles.input}
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="tu@email.com"
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Contraseña</label>
              <input
                className={styles.input}
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />
            </div>

            <button className={styles.btn} type="submit" disabled={loading}>
              {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </button>
          </form>

          <p className={styles.footer}>
            ¿Ya tenés cuenta? <Link to="/login" className={styles.footerLink}>Iniciá sesión</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register