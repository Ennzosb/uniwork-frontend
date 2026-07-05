import { Link } from 'react-router-dom'
import styles from './OfferCard.module.css'

const CATEGORY_LABELS = {
  flexible: 'Empleo flexible',
  internship: 'Pasantía y Carrera',
}

const MODALITY_LABELS = {
  presential: 'Presencial',
  remote: 'Remoto',
  hybrid: 'Híbrido',
}

function OfferCard({ offer }) {
  const companyName = offer.company?.companyName ?? offer.company_name ?? '?'
  const initial = companyName.charAt(0).toUpperCase()
  const category = CATEGORY_LABELS[offer.category] ?? null
  const city = offer.city ?? offer.location
  const schedule = offer.schedule ?? offer.job_type
  const modality = MODALITY_LABELS[offer.modality] ?? null

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.avatar}>{initial}</div>
        <div className={styles.info}>
          <div className={styles.titleRow}>
            <h3 className={styles.title}>{offer.title}</h3>
            {offer.is_new && <span className={styles.badge}>Nuevo</span>}
          </div>
          <p className={styles.company}>{companyName}</p>
        </div>
        {category && <span className={styles.categoryBadge}>{category}</span>}
      </div>

      {offer.tags?.length > 0 && (
        <div className={styles.tags}>
          {offer.tags.map(tag => (
            <span key={tag} className={styles.tag}>{tag}</span>
          ))}
        </div>
      )}

      <div className={styles.meta}>
        {city && <span>📍 {city}</span>}
        {schedule && <span className={styles.metaDot}>{schedule}</span>}
        {modality && <span className={styles.metaDot}>{modality}</span>}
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