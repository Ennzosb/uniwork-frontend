import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import styles from "./Admin.module.css";

export default function AdminPanel() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin/stats").then(r => {
      setStats(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className={styles.loading}>Cargando...</div>;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Panel de Administración</h1>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statNumber}>{stats?.totalUsers ?? 0}</span>
          <span className={styles.statLabel}>Usuarios totales</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statNumber}>{stats?.totalStudents ?? 0}</span>
          <span className={styles.statLabel}>Estudiantes</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statNumber}>{stats?.totalCompanies ?? 0}</span>
          <span className={styles.statLabel}>Empresas</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statNumber}>{stats?.verifiedCompanies ?? 0}</span>
          <span className={styles.statLabel}>Empresas verificadas</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statNumber}>{stats?.totalOffers ?? 0}</span>
          <span className={styles.statLabel}>Ofertas activas</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statNumber}>{stats?.totalApplications ?? 0}</span>
          <span className={styles.statLabel}>Postulaciones</span>
        </div>
        <div className={styles.statCard + " " + styles.statCardAlert}>
          <span className={styles.statNumber}>{stats?.pendingReports ?? 0}</span>
          <span className={styles.statLabel}>Reportes pendientes</span>
        </div>
        <div className={styles.statCard + " " + styles.statCardAlert}>
          <span className={styles.statNumber}>{stats?.pendingCompanies ?? 0}</span>
          <span className={styles.statLabel}>Empresas por verificar</span>
        </div>
      </div>

      <h2 className={styles.subtitle}>Accesos rápidos</h2>
      <div className={styles.quickLinks}>
        <Link to="/admin/usuarios" className={styles.quickLink}>👥 Usuarios</Link>
        <Link to="/admin/empresas" className={styles.quickLink}>🏢 Empresas</Link>
        <Link to="/admin/ofertas" className={styles.quickLink}>💼 Ofertas</Link>
        <Link to="/admin/reportes" className={styles.quickLink}>🚨 Reportes</Link>
      </div>
    </div>
  );
}