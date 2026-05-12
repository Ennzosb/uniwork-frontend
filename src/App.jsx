import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Empleos from './pages/Empleos'
import Pasantias from './pages/Pasantias'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Perfil from './pages/Perfil'
import OfertaDetalle from './pages/OfertaDetalle'
import MisPostulaciones from './pages/MisPostulaciones'
import EmpresaPerfil from './pages/EmpresaPerfil'
import EmpresaPanel from './pages/EmpresaPanel'
import EmpresaOferta from './pages/EmpresaOferta'
import EmpresaCandidatos from './pages/EmpresaCandidatos'
import NotFound from './pages/NotFound'
import ProtectedRoute from './components/layout/ProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/empleos" element={<Empleos />} />
        <Route path="/pasantias" element={<Pasantias />} />
        <Route path="/ofertas/:id" element={<OfertaDetalle />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/perfil" element={
          <ProtectedRoute roles={['student']}>
            <Perfil />
          </ProtectedRoute>
        } />
        <Route path="/mis-postulaciones" element={
          <ProtectedRoute roles={['student']}>
            <MisPostulaciones />
          </ProtectedRoute>
        } />

        <Route path="/empresa" element={
          <ProtectedRoute roles={['company']}>
            <EmpresaPanel />
          </ProtectedRoute>
        } />
        <Route path="/empresa/perfil" element={
          <ProtectedRoute roles={['company']}>
            <EmpresaPerfil />
          </ProtectedRoute>
        } />
        <Route path="/empresa/ofertas/nueva" element={
          <ProtectedRoute roles={['company']}>
            <EmpresaOferta />
          </ProtectedRoute>
        } />
        <Route path="/empresa/ofertas/:id/editar" element={
          <ProtectedRoute roles={['company']}>
            <EmpresaOferta />
          </ProtectedRoute>
        } />
        <Route path="/empresa/ofertas/:id/candidatos" element={
          <ProtectedRoute roles={['company']}>
            <EmpresaCandidatos />
          </ProtectedRoute>
        } />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App