import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import styles from './Auth.module.css'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/auth/login', form)
      login(res.data.token, res.data.user)
      const role = res.data.user.role
      if (role === 'admin') navigate('/admin')
      else if (role === 'company') navigate('/empresa')
      else navigate('/perfil')
    } catch (err) {
      setError(err.response?.data?.message || 'Error al iniciar sesión')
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

          <h1 className={styles.title}>Iniciar sesión</h1>

          {error && <p className={styles.error}>{error}</p>}

          <form onSubmit={handleSubmit} className={styles.form}>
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
              {loading ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>

          <p className={styles.footer}>
            ¿No tenés cuenta? <Link to="/register" className={styles.footerLink}>Registrate</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login