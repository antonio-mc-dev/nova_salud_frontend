import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Ventas from './pages/Ventas';
import Medicamentos from './pages/Medicamentos';
import Laboratorios from './pages/mantenimiento/Laboratorios';
import Categorias from './pages/mantenimiento/Categorias';
import Presentaciones from './pages/mantenimiento/Presentaciones';
import UnidadesVenta from './pages/mantenimiento/UnidadesVenta';
import Cargos from './pages/mantenimiento/Cargos';
import Empleados from './pages/mantenimiento/Empleados';
import Clientes from './pages/mantenimiento/Clientes';
import Comprobante from './pages/Comprobante';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/comprobante" element={<Comprobante />} />
          
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/ventas" replace />} />
            <Route path="ventas" element={<Ventas />} />
            <Route path="medicamentos" element={<Medicamentos />} />
            
            <Route path="mantenimiento">
              <Route path="laboratorios" element={<Laboratorios />} />
              <Route path="categorias" element={<Categorias />} />
              <Route path="presentaciones" element={<Presentaciones />} />
              <Route path="unidades-venta" element={<UnidadesVenta />} />
              <Route path="cargos" element={<Cargos />} />
              <Route path="empleados" element={<Empleados />} />
              <Route path="clientes" element={<Clientes />} />
            </Route>
          </Route>
          
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
