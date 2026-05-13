import { useState, useEffect } from "react";
import api from "../../services/api";
import styles from "./Admin.module.css";

const CATEGORY_LABELS = { flexible: "Empleo flexible", internship: "Pasantía" };
const STATUS_LABELS = { active: "Activa", paused: "Pausada", closed: "Cerrada" };

export default function AdminOfertas() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchOffers(); }, []);

  async function fetchOffers() {
    try {
      const r = await api.get("/admin/offers");
      setOffers(r.data.offers ?? r.data);
    } finally {
      setLoading(false);
    }
  }

  async function deleteOffer(id) {
    if (!confirm("¿Eliminar esta oferta? Esta acción no se puede deshacer.")) return;
    await api.delete(`/admin/offers/${id}`);
    fetchOffers();
  }

  async function toggleFeatured(id) {
    await api.put(`/admin/offers/${id}/featured`);
    fetchOffers();
  }

  if (loading) return <div className={styles.loading}>Cargando...</div>;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Ofertas</h1>
      <p className={styles.pageDesc}>
        Destacar una oferta la muestra primero en los listados. La eliminación es permanente.
      </p>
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
            {offers.map(o => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.title}</td>
                <td>{o.company?.companyName ?? o.company?.company_name ?? "—"}</td>
                <td>{CATEGORY_LABELS[o.category] ?? o.category}</td>
                <td>
                  <span className={o.status === "active" ? styles.active : styles.inactive}>
                    {STATUS_LABELS[o.status] ?? o.status}
                  </span>
                </td>
                <td>{o.isFeatured ?? o.is_featured ? "⭐" : "—"}</td>
                <td className={styles.actions}>
                  <button
                    className={styles.btnSecondary}
                    onClick={() => toggleFeatured(o.id)}
                  >
                    {o.isFeatured ?? o.is_featured ? "Quitar destacada" : "Destacar"}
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
    </div>
  );
}