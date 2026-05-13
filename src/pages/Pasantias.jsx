import { useState, useEffect } from 'react'
import Navbar from '../components/layout/Navbar'
import OfferCard from '../components/ui/OfferCard'
import styles from './Offers.module.css'
import api from '../services/api'

function Pasantias() {
  const [offers, setOffers] = useState([])
  const [search, setSearch] = useState('')
  const [location, setLocation] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get('/offers', { params: { category: 'internship', search, city: location } })
      .then(res => setOffers(res.data.offers || []))
      .catch(() => setOffers([]))
      .finally(() => setLoading(false))
  }, [search, location])

  return (
    <>
      <Navbar />
      <main className={styles.container}>
        <h1 className={styles.title}>Pasantías y Carrera</h1>
        <p className={styles.subtitle}>Puestos relacionados con tu carrera para ganar experiencia profesional.</p>

        <div className={styles.filters}>
          <input
            className={styles.searchInput}
            placeholder="Buscar..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <input
            className={styles.locationInput}
            placeholder="Todas las ubicaciones"
            value={location}
            onChange={e => setLocation(e.target.value)}
          />
          <button className={styles.filterBtn}>Más filtros</button>
        </div>

        {loading ? (
          <p className={styles.loading}>Cargando...</p>
        ) : (
          <div className={styles.grid}>
            {offers.map(offer => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
            {offers.length === 0 && (
              <p className={styles.empty}>No se encontraron ofertas.</p>
            )}
          </div>
        )}
      </main>
    </>
  )
}

export default Pasantias