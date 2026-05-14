import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import api from '../services/api'
import styles from './Landing.module.css'

const IMAGES = [
  'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&q=80',
  'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800&q=80',
  'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&q=80',
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80',
]

const STEPS = [
  { icon: '👤', title: 'Creá tu perfil', desc: 'Cargá tu CV y completá tu información académica en minutos.' },
  { icon: '🔍', title: 'Explorá ofertas', desc: 'Filtrá por categoría, ciudad y modalidad para encontrar lo que buscás.' },
  { icon: '🚀', title: 'Postulate fácil', desc: 'Enviá tu postulación con un click y seguí el estado desde tu panel.' },
]

const SCROLL_AMOUNT = 300

function Landing() {
  const [featured, setFeatured] = useState([])
  const [imgIndex, setImgIndex] = useState(0)
  const scrollRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/offers?isFeatured=true&limit=10')
      .then(res => setFeatured(res.data.offers || []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setImgIndex(i => (i + 1) % IMAGES.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  function handleScrollLeft() {
    scrollRef.current.scrollBy({ left: -SCROLL_AMOUNT, behavior: 'smooth' })
  }

  function handleScrollRight() {
    scrollRef.current.scrollBy({ left: SCROLL_AMOUNT, behavior: 'smooth' })
  }

  return (
    <>
      <Navbar />
      <main>
        <section className={styles.hero}>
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
              {IMAGES.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt="Jóvenes trabajando"
                  className={`${styles.carouselImg} ${i === imgIndex ? styles.carouselActive : ''}`}
                />
              ))}
              <div className={styles.carouselDots}>
                {IMAGES.map((_, i) => (
                  <span
                    key={i}
                    className={`${styles.dot} ${i === imgIndex ? styles.dotActive : ''}`}
                    onClick={() => setImgIndex(i)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className={styles.howSection}>
          <h2 className={styles.howTitle}>¿Cómo funciona?</h2>
          <p className={styles.howSubtitle}>Tres pasos para conseguir tu próxima oportunidad</p>
          <div className={styles.howGrid}>
            {STEPS.map((step, i) => (
              <div key={i} className={styles.howCard}>
                <div className={styles.howIcon}>{step.icon}</div>
                <div className={styles.howStep}>Paso {i + 1}</div>
                <h3 className={styles.howCardTitle}>{step.title}</h3>
                <p className={styles.howCardDesc}>{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {featured.length > 0 && (
          <section className={styles.featuredSection}>
            <div className={styles.featuredHeader}>
              <div>
                <h2 className={styles.featuredTitle}>⭐ Ofertas destacadas</h2>
                <p className={styles.featuredSubtitle}>Oportunidades seleccionadas especialmente para vos</p>
              </div>
              <Link to="/empleos?featured=true" className={styles.featuredLink}>Ver todas →</Link>
            </div>
            <div className={styles.carouselWrapper}>
              <button className={`${styles.arrowBtn} ${styles.arrowLeft}`} onClick={handleScrollLeft}>‹</button>
              <div className={styles.featuredScroll} ref={scrollRef}>
                {featured.map(offer => (
                  <div key={offer.id} className={styles.featuredCard}>
                    <div className={styles.featuredCardHeader}>
                      <div className={styles.featuredAvatar}>
                        {(offer.company?.companyName ?? '?').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className={styles.featuredCardTitle}>{offer.title}</h3>
                        <p className={styles.featuredCardCompany}>{offer.company?.companyName}</p>
                      </div>
                    </div>
                    <div className={styles.featuredCardMeta}>
                      <span>📍 {offer.city}</span>
                      <span>💼 {offer.schedule === 'part-time' ? 'Part-time' : 'Full-time'}</span>
                      {offer.salary && <span>💰 ${offer.salary}/mes</span>}
                    </div>
                    {offer.tags?.length > 0 && (
                      <div className={styles.featuredCardTags}>
                        {offer.tags.slice(0, 3).map(tag => (
                          <span key={tag} className={styles.featuredTag}>{tag}</span>
                        ))}
                      </div>
                    )}
                    <button
                      className={styles.featuredCardBtn}
                      onClick={() => navigate(`/ofertas/${offer.id}`)}
                    >
                      Ver detalle
                    </button>
                  </div>
                ))}
              </div>
              <button className={`${styles.arrowBtn} ${styles.arrowRight}`} onClick={handleScrollRight}>›</button>
            </div>
          </section>
        )}
      </main>
    </>
  )
}

export default Landing