import { useState, useEffect } from "react";
import api from "../../services/api";
import styles from "./Admin.module.css";

const ROLE_LABELS = { student: "Estudiante", company: "Empresa", admin: "Admin" };

export default function AdminUsuarios() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInactive, setShowInactive] = useState(false);

  useEffect(() => { fetchUsers(); }, [showInactive]);

  async function fetchUsers() {
    setLoading(true);
    try {
      const params = showInactive ? { isActive: 'false' } : {};
      const r = await api.get("/admin/users", { params });
      setUsers(r.data.users ?? r.data);
    } finally {
      setLoading(false);
    }
  }

  async function ban(id, isActive) {
    const accion = isActive ? "suspender" : "reactivar";
    if (!confirm(`¿Querés ${accion} esta cuenta?`)) return;
    await api.put(`/admin/users/${id}/toggle-status`);
    fetchUsers();
  }

  async function deleteUser(id) {
    if (!confirm("¿Eliminar este usuario? Esta acción no se puede deshacer.")) return;
    await api.delete(`/admin/users/${id}`);
    fetchUsers();
  }

  if (loading) return <div className={styles.loading}>Cargando...</div>;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Usuarios</h1>
      <p className={styles.pageDesc}>
        La suspensión bloquea el acceso a la cuenta. La eliminación es permanente.
      </p>

      <div className={styles.filterRow}>
        <button
          className={showInactive ? styles.btnDanger : styles.btnSecondary}
          onClick={() => setShowInactive(prev => !prev)}
        >
          {showInactive ? 'Ver activos' : 'Ver suspendidos'}
        </button>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Email</th>
              <th>Nombre</th>
              <th>Rol</th>
              <th>Cuenta</th>
              <th>Registrado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', color: '#6b7280', padding: '2rem' }}>
                  No hay usuarios {showInactive ? 'suspendidos' : 'activos'}.
                </td>
              </tr>
            )}
            {users.map(u => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.email}</td>
                <td>
                  {u.studentProfile
                    ? `${u.studentProfile.firstName} ${u.studentProfile.lastName}`
                    : u.companyProfile?.companyName ?? "—"}
                </td>
                <td>
                  <span className={styles["role_" + u.role]}>
                    {ROLE_LABELS[u.role] ?? u.role}
                  </span>
                </td>
                <td>
                  <span className={u.isActive ? styles.active : styles.inactive}>
                    {u.isActive ? "Activa" : "Suspendida"}
                  </span>
                </td>
                <td>{new Date(u.createdAt).toLocaleDateString("es-AR")}</td>
                <td className={styles.actions}>
                  {u.role !== "admin" && (
                    <button
                      className={u.isActive ? styles.btnWarn : styles.btnSecondary}
                      onClick={() => ban(u.id, u.isActive)}
                    >
                      {u.isActive ? "Suspender" : "Reactivar"}
                    </button>
                  )}
                  {u.role !== "admin" && u.isActive && (
                    <button className={styles.btnDanger} onClick={() => deleteUser(u.id)}>
                      Eliminar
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