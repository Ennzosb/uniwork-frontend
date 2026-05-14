import { useState, useEffect } from 'react'
import Navbar from '../components/layout/Navbar'
import OfferCard from '../components/ui/OfferCard'
import OfferFilters from '../components/ui/OfferFilters'
import styles from './Offers.module.css'
import api from '../services/api'

function Pasantias() {
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({})

  useEffect(() => {
    setLoading(true)
    const params = { category: 'internship' }
    if (filters.search) params.search = filters.search
    if (filters.city) params.city = filters.city
    if (filters.modality) params.modality = filters.modality
    if (filters.schedule) params.schedule = filters.schedule
    if (filters.featured) params.isFeatured = true
    api.get('/offers', { params })
      .then(res => setOffers(res.data.offers || []))
      .catch(() => setOffers([]))
      .finally(() => setLoading(false))
  }, [filters])

  return (
    <>
      <Navbar />
      <main className={styles.container}>
        <h1 className={styles.title}>Pasantías y Carrera</h1>
        <p className={styles.subtitle}>Puestos relacionados con tu carrera para ganar experiencia profesional.</p>
        <OfferFilters onChange={setFilters} />
        {loading ? (
          <p className={styles.loading}>Cargando...</p>
        ) : (
          <div className={styles.grid}>
            {offers.map(offer => <OfferCard key={offer.id} offer={offer} />)}
            {offers.length === 0 && <p className={styles.empty}>No se encontraron ofertas.</p>}
          </div>
        )}
      </main>
    </>
  )
}

export default Pasantias