import { useState, useEffect, useRef } from "react";
import api from "../../services/api";
import styles from "./Admin.module.css";

const CATEGORY_LABELS = { flexible: "Empleo flexible", internship: "Pasantía" };
const LIMIT = 15;

export default function AdminOfertas() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const debounceRef = useRef(null);

  useEffect(() => {
    setPage(1);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchOffers(1), 350);
    return () => clearTimeout(debounceRef.current);
  }, [search, category]);

  useEffect(() => { fetchOffers(page); }, [page]);

  async function fetchOffers(p) {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: LIMIT, page: p });
      if (search) params.append('search', search);
      if (category) params.append('category', category);
      const r = await api.get(`/admin/offers?${params.toString()}`);
      setOffers(r.data.offers ?? r.data);
      setTotalPages(r.data.totalPages ?? 1);
      setTotal(r.data.total ?? 0);
    } finally {
      setLoading(false);
    }
  }

  async function deleteOffer(id) {
    if (!confirm("¿Eliminar esta oferta? Esta acción no se puede deshacer.")) return;
    await api.delete(`/admin/offers/${id}`);
    fetchOffers(page);
  }

  async function toggleFeatured(id) {
    await api.put(`/admin/offers/${id}/featured`);
    fetchOffers(page);
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Ofertas</h1>
      <p className={styles.pageDesc}>
        Destacar una oferta la muestra primero en los listados. La eliminación es permanente.
        <span className={styles.totalCount}> {total} ofertas en total.</span>
      </p>

      <div className={styles.filterRow}>
        <input
          className={styles.filterInput}
          placeholder="Buscar por título o empresa..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className={styles.filterSelect}
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          <option value="">Todas las categorías</option>
          <option value="flexible">Empleo flexible</option>
          <option value="internship">Pasantía</option>
        </select>
        {(search || category) && (
          <button className={styles.clearFilterBtn} onClick={() => { setSearch(''); setCategory(''); }}>
            Limpiar
          </button>
        )}
      </div>

      {loading ? (
        <div className={styles.loading}>Cargando...</div>
      ) : (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Título</th>
                  <th>Empresa</th>
                  <th>Categoría</th>
                  <th>Estado</th>
                  <th>Destacada</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {offers.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', color: '#9ca3af', padding: '2rem' }}>Sin resultados.</td></tr>
                ) : offers.map(o => (
                  <tr key={o.id}>
                    <td>{o.id}</td>
                    <td>{o.title}</td>
                    <td>{o.company?.companyName ?? "—"}</td>
                    <td>{CATEGORY_LABELS[o.category] ?? o.category}</td>
                    <td>
                      <span className={o.isActive ? styles.active : styles.inactive}>
                        {o.isActive ? "Activa" : "Inactiva"}
                      </span>
                    </td>
                    <td>{o.isFeatured ? "⭐" : "—"}</td>
                    <td className={styles.actions}>
                      <button className={styles.btnSecondary} onClick={() => toggleFeatured(o.id)}>
                        {o.isFeatured ? "Quitar destacada" : "Destacar"}
                      </button>
                      <button className={styles.btnDanger} onClick={() => deleteOffer(o.id)}>
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button className={styles.pageBtn} onClick={() => setPage(p => p - 1)} disabled={page === 1}>
                ← Anterior
              </button>
              <span className={styles.pageInfo}>Página {page} de {totalPages}</span>
              <button className={styles.pageBtn} onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>
                Siguiente →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}