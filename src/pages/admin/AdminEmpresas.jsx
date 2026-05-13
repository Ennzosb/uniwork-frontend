import { useState, useEffect } from "react";
import api from "../../services/api";
import styles from "./Admin.module.css";

export default function AdminEmpresas() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchCompanies(); }, []);

  async function fetchCompanies() {
    try {
      const r = await api.get("/admin/users");
      const all = r.data.users ?? r.data;
      setCompanies(all.filter(u => u.role === "company"));
    } finally {
      setLoading(false);
    }
  }

  async function verify(id) {
    await api.put(`/admin/companies/${id}/verify`);
    fetchCompanies();
  }

  async function ban(id, isActive) {
    const accion = isActive ? "suspender" : "reactivar";
    if (!confirm(`¿Querés ${accion} esta cuenta?`)) return;
    await api.put(`/admin/users/${id}/toggle-status`);
    fetchCompanies();
  }

  if (loading) return <div className={styles.loading}>Cargando...</div>;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Empresas</h1>
      <p className={styles.pageDesc}>
        Verificá empresas para que puedan publicar ofertas. La suspensión es solo para casos de abuso.
      </p>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Email</th>
              <th>Nombre empresa</th>
              <th>Verificada</th>
              <th>Cuenta</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {companies.map(u => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.email}</td>
                <td>{u.companyProfile?.companyName ?? "—"}</td>
                <td>
                  <span className={u.companyProfile?.isVerified ? styles.active : styles.inactive}>
                    {u.companyProfile?.isVerified ? "✓ Verificada" : "Pendiente"}
                  </span>
                </td>
                <td>
                  <span className={u.isActive ? styles.active : styles.inactive}>
                    {u.isActive ? "Activa" : "Suspendida"}
                  </span>
                </td>
                <td className={styles.actions}>
                  {!u.companyProfile?.isVerified && (
                    <button className={styles.btnSuccess} onClick={() => verify(u.id)}>
                      Verificar
                    </button>
                  )}
                  <button
                    className={u.isActive ? styles.btnWarn : styles.btnSecondary}
                    onClick={() => ban(u.id, u.isActive)}
                  >
                    {u.isActive ? "Suspender" : "Reactivar"}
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