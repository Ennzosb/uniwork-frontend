import { useState, useEffect, useRef } from 'react'
import styles from './OfferFilters.module.css'

const CITIES = ['Todas las ciudades', 'Buenos Aires', 'Córdoba', 'Rosario']
const MODALITIES = ['Cualquier modalidad', 'Presencial', 'Remoto', 'Híbrido']
const SCHEDULES = ['Cualquier jornada', 'Part-time', 'Full-time']

const MODALITY_MAP = { 'Presencial': 'presential', 'Remoto': 'remote', 'Híbrido': 'hybrid' }
const SCHEDULE_MAP = { 'Part-time': 'part-time', 'Full-time': 'full-time' }

function OfferFilters({ onChange }) {
  const [search, setSearch] = useState('')
  const [city, setCity] = useState('')
  const [modality, setModality] = useState('')
  const [schedule, setSchedule] = useState('')
  const [featured, setFeatured] = useState(false)
  const debounceRef = useRef(null)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      onChange({ search, city, modality, schedule, featured })
    }, 350)
    return () => clearTimeout(debounceRef.current)
  }, [search, city, modality, schedule, featured])

  const handleClear = () => {
    setSearch('')
    setCity('')
    setModality('')
    setSchedule('')
    setFeatured(false)
  }

  const hasFilters = search || city || modality || schedule || featured

  return (
    <div className={styles.wrapper}>
      <div className={styles.row}>
        <input
          className={styles.searchInput}
          placeholder="Buscar por título, empresa o etiqueta..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className={styles.select} value={city || 'Todas las ciudades'} onChange={e => setCity(e.target.value === 'Todas las ciudades' ? '' : e.target.value)}>
          {CITIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <select className={styles.select} value={modality ? Object.keys(MODALITY_MAP).find(k => MODALITY_MAP[k] === modality) : 'Cualquier modalidad'} onChange={e => setModality(MODALITY_MAP[e.target.value] || '')}>
          {MODALITIES.map(m => <option key={m}>{m}</option>)}
        </select>
        <select className={styles.select} value={schedule ? Object.keys(SCHEDULE_MAP).find(k => SCHEDULE_MAP[k] === schedule) : 'Cualquier jornada'} onChange={e => setSchedule(SCHEDULE_MAP[e.target.value] || '')}>
          {SCHEDULES.map(s => <option key={s}>{s}</option>)}
        </select>
        {hasFilters && (
          <button className={styles.clearBtn} onClick={handleClear}>Limpiar filtros</button>
        )}
      </div>
      <div className={styles.featuredRow}>
        <label className={styles.featuredLabel}>
          <input
            type="checkbox"
            checked={featured}
            onChange={e => setFeatured(e.target.checked)}
            className={styles.featuredCheck}
          />
          ⭐ Solo destacadas
        </label>
      </div>
    </div>
  )
}

export default OfferFilters