import { Link } from 'react-router-dom'
import styles from './OfferCard.module.css'

function OfferCard({ offer }) {
  const initial = offer.company_name?.charAt(0).toUpperCase() || '?'

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.avatar}>{initial}</div>
        <div className={styles.info}>
          <div className={styles.titleRow}>
            <h3 className={styles.title}>{offer.title}</h3>
            {offer.is_new && <span className={styles.badge}>Nuevo</span>}
          </div>
          <p className={styles.company}>{offer.company_name}</p>
        </div>
      </div>

      {offer.tags?.length > 0 && (
        <div className={styles.tags}>
          {offer.tags.map(tag => (
            <span key={tag} className={styles.tag}>{tag}</span>
          ))}
        </div>
      )}

      <div className={styles.meta}>
        <span>{offer.location}</span>
        <span>{offer.job_type}</span>
      </div>

      {offer.salary && (
        <p className={styles.salary}>${offer.salary} / mes</p>
      )}

      <Link to={`/ofertas/${offer.id}`} className={styles.btn}>
        Ver detalle
      </Link>
    </div>
  )
}

export default OfferCard