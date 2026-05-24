import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import styles from './Navbar.module.css'

function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [notifications, setNotifications] = useState([])
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const unread = notifications.filter(n => !n.isRead).length

  useEffect(() => {
    if (!user) return
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [user])

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  async function fetchNotifications() {
    try {
      const res = await api.get('/notifications')
      setNotifications(res.data.notifications || res.data || [])
    } catch {}
  }

  async function markRead(id) {
    try {
      await api.put(`/notifications/${id}/read`)
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
    } catch {}
  }

  async function markAllRead() {
    try {
      await api.put('/notifications/read-all')
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
    } catch {}
  }

  function handleNotifClick(n) {
    markRead(n.id)
    setOpen(false)
    if (user.role === 'company' && n.relatedId) {
      navigate(`/empresa/ofertas/${n.relatedId}/candidatos`)
    } else if (user.role === 'student') {
      navigate('/mis-postulaciones')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const profilePath = () => {
    if (user.role === 'student') return '/perfil'
    if (user.role === 'company') return '/empresa/perfil'
    return null
  }

  return (
    <nav className={styles.navbar}>
      <Link to="/" className={styles.logo}>
        <span className={styles.logoIcon}>U</span>
        <span className={styles.logoText}>UniWork</span>
      </Link>

      <div className={styles.links}>
        <Link to="/empleos" className={`${styles.link} ${location.pathname === '/empleos' ? styles.active : ''}`}>
          💼 Empleos
        </Link>
        <Link to="/pasantias" className={`${styles.link} ${location.pathname === '/pasantias' ? styles.active : ''}`}>
          🎓 Pasantías & Carrera
        </Link>
      </div>

      <div className={styles.right}>
        {user ? (
          <>
            {user.role === 'student' && (
              <Link to="/mis-postulaciones" className={styles.navLink}>Mis postulaciones</Link>
            )}
            {user.role === 'company' && (
              <Link to="/empresa" className={styles.navLink}>Panel empresa</Link>
            )}
            {user.role === 'admin' && (
              <Link to="/admin" className={styles.navLink}>Admin</Link>
            )}

            <div className={styles.bellWrapper} ref={ref}>
              <button className={styles.bellBtn} onClick={() => setOpen(o => !o)}>
                🔔
                {unread > 0 && <span className={styles.badge}>{unread > 9 ? '9+' : unread}</span>}
              </button>

              {open && (
                <div className={styles.dropdown}>
                  <div className={styles.dropdownHeader}>
                    <span>Notificaciones</span>
                    {unread > 0 && (
                      <button className={styles.markAll} onClick={markAllRead}>
                        Marcar todas como leídas
                      </button>
                    )}
                  </div>
                  <div className={styles.dropdownList}>
                    {notifications.length === 0 ? (
                      <p className={styles.empty}>Sin notificaciones</p>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n.id}
                          className={`${styles.notifItem} ${!n.isRead ? styles.unread : ''}`}
                          onClick={() => handleNotifClick(n)}
                        >
                          <p className={styles.notifTitle}>{n.title}</p>
                          <p className={styles.notifMsg}>{n.message}</p>
                          <span className={styles.notifDate}>
                            {new Date(n.createdAt).toLocaleDateString('es-AR')}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {profilePath() ? (
              <Link to={profilePath()} className={styles.profileLink}>
                👤 Mi Perfil
              </Link>
            ) : (
              <span className={styles.profileLink}>👤 Admin</span>
            )}
            <button className={styles.logoutBtn} onClick={handleLogout}>Salir</button>
          </>
        ) : (
          <>
            <Link to="/login" className={styles.navLink}>Iniciar sesión</Link>
            <Link to="/register" className={styles.registerBtn}>Registrarse</Link>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar