import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import styles from './Navbar.module.css'

function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className={styles.navbar}>
      <Link to="/" className={styles.logo}>
        <span className={styles.logoIcon}>U</span>
        <span className={styles.logoText}>UniWork</span>
      </Link>

      <div className={styles.links}>
        <Link
          to="/empleos"
          className={`${styles.link} ${location.pathname === '/empleos' ? styles.active : ''}`}
        >
          💼 Empleos
        </Link>
        <Link
          to="/pasantias"
          className={`${styles.link} ${location.pathname === '/pasantias' ? styles.active : ''}`}
        >
          🎓 Pasantías & Carrera
        </Link>
      </div>

      <div className={styles.right}>
        {user ? (
          <>
            {user.role === 'student' && (
              <Link to="/mis-postulaciones" className={styles.navLink}>
                Mis postulaciones
              </Link>
            )}
            {user.role === 'company' && (
              <Link to="/empresa" className={styles.navLink}>
                Panel empresa
              </Link>
            )}
            {user.role === 'admin' && (
              <Link to="/admin" className={styles.navLink}>
                Admin
              </Link>
            )}
            <Link
              to={user.role === 'student' ? '/perfil' : '/empresa/perfil'}
              className={styles.profileLink}
            >
              👤 {user.first_name || user.company_name || 'Mi Perfil'}
            </Link>
            <button className={styles.logoutBtn} onClick={handleLogout}>
              Salir
            </button>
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