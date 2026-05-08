import { NavLink } from 'react-router-dom';
import { ShoppingCart, Pill, Settings, Users, Box, Tag, Layers, UserCircle } from 'lucide-react';

const Sidebar = () => {
  const navLinkClasses = ({ isActive }) =>
    `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
      isActive
        ? 'bg-verdeFondo text-verdePrincipal font-medium'
        : 'text-grisTexto hover:bg-gray-100'
    }`;

  return (
    <aside className="w-64 bg-blanco border-r border-gray-200 h-screen fixed left-0 top-16 overflow-y-auto pb-20">
      <div className="p-4">
        <div className="space-y-1 mb-8">
          <NavLink to="/ventas" className={navLinkClasses}>
            <ShoppingCart size={20} />
            <span>Ventas</span>
          </NavLink>
          
          <NavLink to="/medicamentos" className={navLinkClasses}>
            <Pill size={20} />
            <span>Medicamentos</span>
          </NavLink>
        </div>

        <div>
          <div className="flex items-center space-x-2 px-4 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <Settings size={16} />
            <span>Mantenimiento</span>
          </div>
          
          <div className="space-y-1">
            <NavLink to="/mantenimiento/laboratorios" className={navLinkClasses}>
              <Box size={20} />
              <span>Laboratorios</span>
            </NavLink>
            <NavLink to="/mantenimiento/categorias" className={navLinkClasses}>
              <Tag size={20} />
              <span>Categorías</span>
            </NavLink>
            <NavLink to="/mantenimiento/presentaciones" className={navLinkClasses}>
              <Layers size={20} />
              <span>Presentaciones</span>
            </NavLink>
            <NavLink to="/mantenimiento/unidades-venta" className={navLinkClasses}>
              <Box size={20} />
              <span>Unidades de Venta</span>
            </NavLink>
            <NavLink to="/mantenimiento/cargos" className={navLinkClasses}>
              <UserCircle size={20} />
              <span>Cargos</span>
            </NavLink>
            <NavLink to="/mantenimiento/empleados" className={navLinkClasses}>
              <Users size={20} />
              <span>Empleados</span>
            </NavLink>
            <NavLink to="/mantenimiento/clientes" className={navLinkClasses}>
              <Users size={20} />
              <span>Clientes</span>
            </NavLink>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
