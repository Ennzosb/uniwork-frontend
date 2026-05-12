import { Link } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import styles from './NotFound.module.css'

function NotFound() {
  return (
    <>
      <Navbar />
      <main className={styles.container}>
        <h1 className={styles.code}>404</h1>
        <p className={styles.message}>Página no encontrada</p>
        <Link to="/" className={styles.btn}>Volver al inicio</Link>
      </main>
    </>
  )
}

export default NotFound