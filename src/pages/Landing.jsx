import { Link } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import styles from './Landing.module.css'

function Landing() {
  return (
    <>
      <Navbar />
      <main className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.title}>
            Tu futuro profesional <br />
            <span className={styles.titleAccent}>empieza aquí</span>
          </h1>
          <p className={styles.subtitle}>
            Conectamos estudiantes universitarios con oportunidades laborales
            flexibles y pasantías que impulsan tu carrera.
          </p>
          <div className={styles.cta}>
            <Link to="/empleos" className={styles.btnPrimary}>Buscar empleos</Link>
            <Link to="/pasantias" className={styles.btnSecondary}>Ver pasantías</Link>
          </div>
          <div className={styles.social}>
            <div className={styles.avatars}>
              <span className={styles.avatar}>👤</span>
              <span className={styles.avatar}>👤</span>
              <span className={styles.avatar}>👤</span>
            </div>
            <span className={styles.socialText}>+2,000 estudiantes ya consiguieron trabajo</span>
          </div>
        </div>

        <div className={styles.heroImage}>
          <div className={styles.imagePlaceholder}>
            <div className={styles.notification}>
              <span>🔔</span>
              <div>
                <p className={styles.notifTitle}>Nueva oferta detectada</p>
                <p className={styles.notifSub}>Hace 2 minutos · Marketing Junior</p>
              </div>
              <button className={styles.notifBtn}>Ver</button>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

export default Landing