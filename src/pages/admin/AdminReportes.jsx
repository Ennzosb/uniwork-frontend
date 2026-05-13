import { useState, useEffect } from "react";
import api from "../../services/api";
import styles from "./Admin.module.css";

const STATUS_LABELS = { pending: "Pendiente", dismissed: "Desestimado", resolved: "Resuelto" };

export default function AdminReportes() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchReports(); }, []);

  async function fetchReports() {
    try {
      const r = await api.get("/admin/reports");
      setReports(r.data.reports ?? r.data);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(id, status) {
    await api.put(`/admin/reports/${id}`, { status });
    fetchReports();
  }

  if (loading) return <div className={styles.loading}>Cargando...</div>;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Reportes</h1>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Oferta</th>
              <th>Motivo</th>
              <th>Descripción</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {reports.map(r => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.offer?.title ?? r.offer_id}</td>
                <td>{r.reason}</td>
                <td className={styles.descCell}>{r.description ?? "—"}</td>
                <td>
                  <span className={styles["report_" + r.status]}>
                    {STATUS_LABELS[r.status] ?? r.status}
                  </span>
                </td>
                <td className={styles.actions}>
                  {r.status === "pending" && (
                    <button className={styles.btnWarn} onClick={() => updateStatus(r.id, "dismissed")}>
                      Desestimar
                    </button>
                  )}
                  {r.status !== "resolved" && (
                    <button className={styles.btnSuccess} onClick={() => updateStatus(r.id, "resolved")}>
                      Resolver
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}